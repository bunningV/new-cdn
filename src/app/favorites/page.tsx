import { Metadata } from 'next'
import MainLayout from '@/components/layout/main-layout'
import FavoritesClient from './favorites-client'

export const metadata: Metadata = {
  title: 'Favorites - Platinum Drive',
  description: 'Favorites'
}

export default function FavoritesPage() {
  return (
    <MainLayout>
      <FavoritesClient />
    </MainLayout>
  )
}
