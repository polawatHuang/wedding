ALTER TABLE `GuestRSVP`
  ADD COLUMN `invitationSource` VARCHAR(191) NOT NULL DEFAULT 'PUBLIC';

CREATE INDEX `GuestRSVP_projectId_submittedAt_idx`
  ON `GuestRSVP`(`projectId`, `submittedAt`);
