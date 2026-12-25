CREATE TABLE `GuestInvitation` (
  `id` VARCHAR(191) NOT NULL,
  `tenantId` VARCHAR(191) NOT NULL,
  `projectId` VARCHAR(191) NOT NULL,
  `guestId` VARCHAR(191) NOT NULL,
  `tokenHash` CHAR(64) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `revokedAt` DATETIME(3) NULL,
  PRIMARY KEY (`id`),
  UNIQUE INDEX `GuestInvitation_tokenHash_key`(`tokenHash`),
  UNIQUE INDEX `GuestInvitation_projectId_guestId_key`(`projectId`, `guestId`),
  INDEX `GuestInvitation_tenantId_projectId_idx`(`tenantId`, `projectId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE `GuestCheckIn` (
  `id` VARCHAR(191) NOT NULL,
  `tenantId` VARCHAR(191) NOT NULL,
  `projectId` VARCHAR(191) NOT NULL,
  `guestId` VARCHAR(191) NOT NULL,
  `checkedInAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `checkedInByUserId` VARCHAR(191) NULL,
  `checkedInByRole` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE INDEX `GuestCheckIn_projectId_guestId_key`(`projectId`, `guestId`),
  INDEX `GuestCheckIn_tenantId_projectId_idx`(`tenantId`, `projectId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE `GuestCheckInAudit` (
  `id` VARCHAR(191) NOT NULL,
  `tenantId` VARCHAR(191) NOT NULL,
  `projectId` VARCHAR(191) NOT NULL,
  `guestId` VARCHAR(191) NOT NULL,
  `guestCheckInId` VARCHAR(191) NOT NULL,
  `action` ENUM('CHECKED_IN', 'DUPLICATE_REJECTED', 'OVERRIDE') NOT NULL,
  `actorUserId` VARCHAR(191) NULL,
  `actorRole` VARCHAR(191) NOT NULL,
  `reason` VARCHAR(191) NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  INDEX `GuestCheckInAudit_tenantId_projectId_action_createdAt_idx`(`tenantId`, `projectId`, `action`, `createdAt`),
  INDEX `GuestCheckInAudit_guestCheckInId_createdAt_idx`(`guestCheckInId`, `createdAt`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

ALTER TABLE `GuestInvitation` ADD CONSTRAINT `GuestInvitation_projectId_fkey`
  FOREIGN KEY (`projectId`) REFERENCES `Project`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE `GuestInvitation` ADD CONSTRAINT `GuestInvitation_guestId_fkey`
  FOREIGN KEY (`guestId`) REFERENCES `Guest`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE `GuestCheckIn` ADD CONSTRAINT `GuestCheckIn_projectId_fkey`
  FOREIGN KEY (`projectId`) REFERENCES `Project`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE `GuestCheckIn` ADD CONSTRAINT `GuestCheckIn_guestId_fkey`
  FOREIGN KEY (`guestId`) REFERENCES `Guest`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE `GuestCheckInAudit` ADD CONSTRAINT `GuestCheckInAudit_projectId_fkey`
  FOREIGN KEY (`projectId`) REFERENCES `Project`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE `GuestCheckInAudit` ADD CONSTRAINT `GuestCheckInAudit_guestId_fkey`
  FOREIGN KEY (`guestId`) REFERENCES `Guest`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE `GuestCheckInAudit` ADD CONSTRAINT `GuestCheckInAudit_guestCheckInId_fkey`
  FOREIGN KEY (`guestCheckInId`) REFERENCES `GuestCheckIn`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
