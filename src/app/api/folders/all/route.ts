import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth/auth'
import prisma from '@/lib/db/prisma'
import { buildBrandAccessWhere } from '@/lib/utils/brand-access'

interface FolderNode {
  id: string
  name: string
  parentId: string | null
  children?: FolderNode[]
  depth: number
}

// Helper function to build folder tree with cycle detection
function buildFolderTree(folders: any[]): FolderNode[] {
  const folderMap = new Map<string, FolderNode>()
  const rootFolders: FolderNode[] = []

  // Create folder nodes
  folders.forEach(folder => {
    folderMap.set(folder.id, {
      id: folder.id,
      name: folder.name,
      parentId: folder.parentId,
      children: [],
      depth: 0,
    })
  })

  // Build tree structure with cycle detection
  folders.forEach(folder => {
    const node = folderMap.get(folder.id)!
    if (folder.parentId && folderMap.has(folder.parentId)) {
      const parent = folderMap.get(folder.parentId)!
      parent.children!.push(node)
    } else {
      rootFolders.push(node)
    }
  })

  // Calculate depth with cycle detection
  function setDepth(node: FolderNode, depth: number, visited: Set<string> = new Set(), maxDepth: number = 100) {
    // Cycle detection
    if (visited.has(node.id)) {
      // Cycle detected - stop recursion to prevent infinite loop
      return
    }

    if (depth >= maxDepth) {
      // Max depth reached - stop to prevent stack overflow
      return
    }

    visited.add(node.id)
    node.depth = depth
    
    if (node.children) {
      // Create new visited set for each branch to allow same folder in different branches
      const branchVisited = new Set(visited)
      node.children.forEach(child => setDepth(child, depth + 1, branchVisited, maxDepth))
    }

    visited.delete(node.id) // Remove from visited when backtracking
  }

  rootFolders.forEach(node => setDepth(node, 0))

  return rootFolders
}

// Flatten tree to list with depth and cycle detection
function flattenTree(nodes: FolderNode[]): FolderNode[] {
  const result: FolderNode[] = []
  const visited = new Set<string>()
  
  function traverse(node: FolderNode, maxDepth: number = 100) {
    // Cycle detection - if we've seen this node in current path, skip it
    if (visited.has(node.id)) {
      // Cycle detected - add node with cycle indicator but don't traverse children
      result.push({ ...node, name: `${node.name} (↻)` })
      return
    }

    if (result.length >= maxDepth * 10) {
      // Safety limit - prevent infinite loops
      return
    }

    visited.add(node.id)
    result.push(node)
    
    if (node.children) {
      // Sort children alphabetically
      node.children.sort((a, b) => a.name.localeCompare(b.name, 'ar'))
      node.children.forEach(child => traverse(child, maxDepth))
    }

    visited.delete(node.id) // Remove when backtracking
  }

  // Sort root folders alphabetically
  nodes.sort((a, b) => a.name.localeCompare(b.name, 'ar'))
  nodes.forEach(node => traverse(node))

  return result
}

// GET - Get all user folders (for upload page folder selection)
export async function GET(request: NextRequest) {
  try {
    const session = await auth()
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Get user with brand info
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { brandId: true },
    })

    // Build where clause - allow access to folders from same brand (SuperAdmin sees all)
    const brandAccessWhere = await buildBrandAccessWhere(session.user.id, user?.brandId || null)

    // Get all folders for this user (including same brand)
    const folders = await prisma.folder.findMany({
      where: brandAccessWhere,
      select: {
        id: true,
        name: true,
        parentId: true,
      },
    })

    // Build folder tree
    const tree = buildFolderTree(folders)
    
    // Flatten tree with depth information
    const flattenedFolders = flattenTree(tree)

    return NextResponse.json({ folders: flattenedFolders })
  } catch (error) {
    console.error('Error fetching all folders:', error)
    return NextResponse.json(
      { error: 'Failed to load folders' },
      { status: 500 }
    )
  }
}
