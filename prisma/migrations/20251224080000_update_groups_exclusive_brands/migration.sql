-- AlterTable: Make brandId unique in GroupBrand (a brand can only belong to ONE group)
ALTER TABLE `GroupBrand` ADD UNIQUE INDEX `GroupBrand_brandId_key`(`brandId`);

-- CreateTable: UserGroupBrand (for fine-grained brand access control within groups)
CREATE TABLE `UserGroupBrand` (
    `id` VARCHAR(191) NOT NULL,
    `userGroupId` VARCHAR(191) NOT NULL,
    `brandId` VARCHAR(191) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `UserGroupBrand_userGroupId_brandId_key`(`userGroupId`, `brandId`),
    INDEX `UserGroupBrand_userGroupId_idx`(`userGroupId`),
    INDEX `UserGroupBrand_brandId_idx`(`brandId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `UserGroupBrand` ADD CONSTRAINT `UserGroupBrand_userGroupId_fkey` FOREIGN KEY (`userGroupId`) REFERENCES `UserGroup`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `UserGroupBrand` ADD CONSTRAINT `UserGroupBrand_brandId_fkey` FOREIGN KEY (`brandId`) REFERENCES `Brand`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
