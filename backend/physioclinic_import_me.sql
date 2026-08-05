SET FOREIGN_KEY_CHECKS=0;

-- Table: users
DROP TABLE IF EXISTS `users`;
CREATE TABLE `users` (
  `id` INT AUTO_INCREMENT NOT NULL PRIMARY KEY,
  `name` VARCHAR(255) NOT NULL ,
  `age` INT NOT NULL ,
  `gender` VARCHAR(255) NOT NULL ,
  `email` VARCHAR(255) NOT NULL ,
  `password` VARCHAR(255) NOT NULL ,
  `location` VARCHAR(255) NOT NULL ,
  `user_type` VARCHAR(255) NOT NULL ,
  `is_verified` TINYINT(1)  ,
  `created_at` DATETIME  
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
INSERT INTO `users` VALUES (1, 'patient 1', 25, 'Male', 'bentiecepa.rk.i.n5.412@gmail.com', '$2b$12$G3vz0q14.Td5uroOVb/9b.POA7Ax.jwA33pqDJ2mQ82LJh1v988Ge', 'MAS', 'patient', 0, '2025-11-23 18:02:39.492130');
INSERT INTO `users` VALUES (2, 'testdr', 35, 'Female', 'test@test.com', '$2b$12$mJM16OTGjpnPswYt6ISbfetIovJpga6ePziiZMcu.vq4ZxevVN6p.', 'MAS', 'doctor', 0, '2025-11-23 18:08:44.659730');
INSERT INTO `users` VALUES (3, 'patient 2', 24, 'Female', 'dennis40flor.es93.7.1@gmail.com', '$2b$12$NwcwY.Ixyt3WnYEqCPmZCeDzUTFPzGR.fgBBDAB6DUGi07OmW0qZO', 'Bengaluru', 'patient', 1, '2025-11-29 19:35:37.620714');
INSERT INTO `users` VALUES (4, 'Patient 3', 19, 'Female', 'markrobert.so.n.56.285@gmail.com', '$2b$12$cWiY.14LuUMNcNd5o64XdOWlb4L69gHIAJ3ywMB3ZbzD.ZWnOl6Si', 'Hyderabad', 'doctor', 0, '2025-11-29 19:38:23.394495');

-- Table: verification_codes
DROP TABLE IF EXISTS `verification_codes`;
CREATE TABLE `verification_codes` (
  `id` INT AUTO_INCREMENT NOT NULL PRIMARY KEY,
  `email` VARCHAR(255) NOT NULL ,
  `code` VARCHAR(255) NOT NULL ,
  `purpose` VARCHAR(255) NOT NULL ,
  `created_at` DATETIME  ,
  `expires_at` DATETIME NOT NULL ,
  `is_used` TINYINT(1)  
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
INSERT INTO `verification_codes` VALUES (1, 'bentiecepa.rk.i.n5.412@gmail.com', '718263', 'email_verification', '2025-11-23 18:02:39.511458', '2025-11-23 18:17:39.510005', 0);
INSERT INTO `verification_codes` VALUES (2, 'test@test.com', '996685', 'email_verification', '2025-11-23 18:08:44.671548', '2025-11-23 18:23:44.671176', 0);
INSERT INTO `verification_codes` VALUES (3, 'dennis40flor.es93.7.1@gmail.com', '242835', 'email_verification', '2025-11-29 19:37:14.487306', '2025-11-29 19:52:14.487032', 0);
INSERT INTO `verification_codes` VALUES (4, 'markrobert.so.n.56.285@gmail.com', '556540', 'email_verification', '2025-11-29 19:38:38.409577', '2025-11-29 19:53:38.409211', 0);

-- Table: medications
DROP TABLE IF EXISTS `medications`;
CREATE TABLE `medications` (
  `id` INT AUTO_INCREMENT NOT NULL PRIMARY KEY,
  `patient_id` INT NOT NULL ,
  `doctor_id` INT NOT NULL ,
  `medication_name` VARCHAR(255) NOT NULL ,
  `dosage` VARCHAR(255) NOT NULL ,
  `frequency` VARCHAR(255) NOT NULL ,
  `duration` VARCHAR(255) NOT NULL ,
  `instructions` TEXT  ,
  `is_taken` TINYINT(1)  ,
  `prescribed_date` DATETIME  
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
INSERT INTO `medications` VALUES (1, 1, 2, 'P500', '500mg', 'twice', '7', 'after food', 1, '2025-11-29 09:27:13.378342');
INSERT INTO `medications` VALUES (2, 1, 2, 'dolo', '650mg', 'twice', '7 days', 'After food', 1, '2025-11-29 13:46:40.130086');
INSERT INTO `medications` VALUES (3, 1, 2, 'eldober', '50mh', 'twice daily', '5 days', 'before food', 0, '2025-11-29 19:47:13.824336');
INSERT INTO `medications` VALUES (4, 3, 2, 'metaphom', '40mh', 'once daily', '4 days', 'before food', 0, '2025-11-29 19:49:21.391679');

-- Table: test_results
DROP TABLE IF EXISTS `test_results`;
CREATE TABLE `test_results` (
  `id` INT AUTO_INCREMENT NOT NULL PRIMARY KEY,
  `patient_id` INT NOT NULL ,
  `test_name` VARCHAR(255) NOT NULL ,
  `score` INT NOT NULL ,
  `notes` TEXT  ,
  `date` DATETIME  
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
INSERT INTO `test_results` VALUES (1, 1, 'Hamilton Depression Test', 15, 'Moderate Depression', '2025-11-29 05:51:06.718432');
INSERT INTO `test_results` VALUES (2, 1, 'Hamilton Depression Test', 18, 'Moderate Depression', '2025-11-29 05:59:07.707825');
INSERT INTO `test_results` VALUES (3, 1, 'Hamilton Depression Test', 22, 'Severe Depression', '2025-11-29 05:59:26.979992');
INSERT INTO `test_results` VALUES (4, 1, 'Hamilton Depression Test', 18, 'Moderate Depression', '2025-11-29 09:25:49.813606');

-- Table: videos
DROP TABLE IF EXISTS `videos`;
CREATE TABLE `videos` (
  `id` INT AUTO_INCREMENT NOT NULL PRIMARY KEY,
  `title` VARCHAR(255) NOT NULL ,
  `description` TEXT  ,
  `url` VARCHAR(255) NOT NULL ,
  `uploaded_by` INT NOT NULL ,
  `upload_date` DATETIME  
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
INSERT INTO `videos` VALUES (1, 'ert', 'ert', '/videos/20251129_081533_temp_video_1764404130907.mp4', 2, '2025-11-29 08:15:33.860584');
INSERT INTO `videos` VALUES (2, '456', '456', '/videos/20251129_083756_temp_video_1764405473706.mp4', 2, '2025-11-29 08:37:56.541574');
INSERT INTO `videos` VALUES (3, '123', 'qwe', '/videos/20251129_090850_temp_video_1764407327727.mp4', 2, '2025-11-29 09:08:50.436901');
INSERT INTO `videos` VALUES (4, '4k', 'vid', '/videos/20251129_092131_temp_video_1764408089403.mp4', 2, '2025-11-29 09:21:31.817714');
INSERT INTO `videos` VALUES (5, 'vjy', 'sean', '/videos/20251129_125648_temp_video_1764421006322.mp4', 2, '2025-11-29 12:56:48.710209');
INSERT INTO `videos` VALUES (6, 'xyz', 'xyz', '/videos/20251129_194625_temp_video_1764445582692.mp4', 2, '2025-11-29 19:46:25.871032');
INSERT INTO `videos` VALUES (7, 'zxc', 'zxc', '/videos/20251129_194847_temp_video_1764445724635.mp4', 2, '2025-11-29 19:48:47.697167');

-- Table: notifications
DROP TABLE IF EXISTS `notifications`;
CREATE TABLE `notifications` (
  `id` INT AUTO_INCREMENT NOT NULL PRIMARY KEY,
  `user_id` INT NOT NULL ,
  `title` VARCHAR(255) NOT NULL ,
  `message` TEXT NOT NULL ,
  `is_read` TINYINT(1)  ,
  `date` DATETIME  
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
INSERT INTO `notifications` VALUES (1, 1, 'New Medication Prescribed', 'Dr. testdr has prescribed new medications for you.', 0, '2025-11-29 09:27:13.378492');
INSERT INTO `notifications` VALUES (2, 1, 'New Medication Prescribed', 'Dr. testdr has prescribed new medications for you.', 0, '2025-11-29 13:46:40.130660');
INSERT INTO `notifications` VALUES (3, 1, 'New Medication Prescribed', 'Dr. testdr has prescribed new medications for you.', 0, '2025-11-29 19:47:13.826703');
INSERT INTO `notifications` VALUES (4, 3, 'New Medication Prescribed', 'Dr. testdr has prescribed new medications for you.', 0, '2025-11-29 19:49:21.391739');

SET FOREIGN_KEY_CHECKS=1;
