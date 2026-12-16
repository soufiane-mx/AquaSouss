-- phpMyAdmin SQL Dump
-- version 5.2.3
-- https://www.phpmyadmin.net/
--
-- Hôte : 127.0.0.1
-- Généré le : mer. 16 déc. 2026 à 19:18
-- Version du serveur : 10.11.19-MariaDB
-- Version de PHP : 8.3.37

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de données : `aquasouss_mvp`
--

-- --------------------------------------------------------

--
-- Structure de la table `activity_logs`
--

CREATE TABLE `activity_logs` (
  `id` varchar(50) NOT NULL,
  `farm_id` varchar(50) DEFAULT NULL,
  `actor_id` varchar(50) DEFAULT NULL,
  `action` varchar(80) NOT NULL,
  `resource_type` varchar(60) NOT NULL,
  `resource_id` varchar(50) DEFAULT NULL,
  `result` varchar(30) NOT NULL,
  `details` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`details`)),
  `created_at` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `activity_logs`
--

INSERT INTO `activity_logs` (`id`, `farm_id`, `actor_id`, `action`, `resource_type`, `resource_id`, `result`, `details`, `created_at`) VALUES
('log_041299ae7da8', 'frm_souss_nord', 'usr_rachid', 'START_MANUAL', 'SECTOR', 'sec_ev3', 'ACCEPTED', '{\"duration_min\": 65}', '2026-12-12 18:29:33'),
('log_05f3a02834b9', 'frm_souss_nord', 'usr_youssef', 'START_MANUAL', 'SECTOR', 'sec_ev1', 'ACCEPTED', '{\"duration_min\": 30}', '2026-12-12 19:07:29'),
('log_1ebded5dfc18', 'frm_souss_nord', 'usr_rachid', 'ARRET_URGENCE', 'FARM', 'frm_souss_nord', 'LOCKED', '{\"reason\": \"Arr\\u00eat d\'urgence manuel\"}', '2026-12-12 19:34:47'),
('log_4cc7311c43ed', 'frm_souss_nord', 'usr_rachid', 'START_MANUAL', 'SECTOR', 'sec_ev1', 'ACCEPTED', '{\"duration_min\": 30}', '2026-12-12 19:26:27'),
('log_55a570327bc9', 'frm_souss_nord', 'usr_rachid', 'SAFETY_LOCK', 'FARM', 'frm_souss_nord', 'LOCKED', '{\"reason\": \"Arr\\u00eat d\'urgence\"}', '2026-12-12 18:02:46'),
('log_6d5e5b3daf54', 'frm_souss_nord', 'usr_rachid', 'START_MANUAL', 'SECTOR', 'sec_ev1', 'ACCEPTED', '{\"duration_min\": 30}', '2026-12-12 19:29:07'),
('log_7f2f53a618f1', 'frm_souss_nord', 'usr_rachid', 'START_MANUAL', 'SECTOR', 'sec_ev1', 'ACCEPTED', '{\"duration_min\": 30}', '2026-12-12 19:27:00'),
('log_8664acef1d70', 'frm_souss_nord', 'usr_rachid', 'START_MANUAL', 'SECTOR', 'sec_ev2', 'ACCEPTED', '{\"duration_min\": 40}', '2026-12-12 19:02:33'),
('log_89849962f94b', 'frm_souss_nord', 'usr_rachid', 'INVITE_MEMBER', 'USER', 'usr_7c7c59426ccb', 'INVITED', '{\"email\": \"vezf@gfehiopv.com\"}', '2026-12-12 19:03:52'),
('log_8c6ade730b6c', 'frm_souss_nord', 'usr_youssef', 'START_MANUAL_REQUEST', 'SECTOR', 'sec_ev1', 'REQUESTED', '{\"duration_min\": 30}', '2026-12-13 09:02:45'),
('log_96f3aae396b6', 'frm_souss_nord', 'usr_rachid', 'SAFETY_LOCK', 'FARM', 'frm_souss_nord', 'LOCKED', '{\"reason\": \"Arr\\u00eat d\'urgence\"}', '2026-12-12 18:02:42'),
('log_98b410899f5f', 'frm_souss_nord', 'usr_rachid', 'START_MANUAL', 'SECTOR', 'sec_ev1', 'ACCEPTED', '{\"duration_min\": 30}', '2026-12-12 19:27:39'),
('log_a08065709889', 'frm_souss_nord', 'usr_rachid', 'START_MANUAL', 'SECTOR', 'sec_ev2', 'ACCEPTED', '{\"duration_min\": 40}', '2026-12-12 19:02:51'),
('log_af47940179a2', 'frm_souss_nord', 'usr_rachid', 'START_MANUAL', 'SECTOR', 'sec_ev3', 'ACCEPTED', '{\"duration_min\": 65}', '2026-12-12 18:29:06'),
('log_b751d9df3b8a', 'frm_souss_nord', 'usr_rachid', 'START_MANUAL', 'SECTOR', 'sec_ev1', 'ACCEPTED', '{\"duration_min\": 30}', '2026-12-12 18:04:08'),
('log_bff37277c08f', 'frm_souss_nord', 'usr_rachid', 'START_MANUAL_REQUEST', 'SECTOR', 'sec_ev1', 'QUEUED', '{\"duration_min\": 30}', '2026-12-13 09:00:41'),
('log_c19ae5f1536e', 'frm_souss_nord', 'usr_rachid', 'APPROVE_IRRIGATION', 'IRRIGATION_RUN', 'run_163821291a7a', 'APPROVED', NULL, '2026-12-12 19:34:10'),
('log_c9db73ea9391', 'frm_souss_nord', 'usr_youssef', 'START_MANUAL', 'SECTOR', 'sec_ev1', 'ACCEPTED', '{\"duration_min\": 30}', '2026-12-12 19:06:28'),
('log_cdcd96268066', 'frm_souss_nord', 'usr_rachid', 'START_MANUAL', 'SECTOR', 'sec_ev1', 'ACCEPTED', '{\"duration_min\": 30}', '2026-12-12 19:25:49'),
('log_cec359b11090', 'frm_souss_nord', 'usr_rachid', 'INVITE_MEMBER', 'USER', 'usr_1f5c3c0644c4', 'INVITED', '{\"email\": \"ali@domaine.com\"}', '2026-12-13 09:01:35'),
('log_e0d6d263d7b0', 'frm_souss_nord', 'usr_rachid', 'APPROVE_IRRIGATION', 'IRRIGATION_RUN', 'run_3229c86a5747', 'APPROVED', NULL, '2026-12-13 09:03:01'),
('log_e6afe6a6a45f', 'frm_souss_nord', 'usr_youssef', 'START_MANUAL_REQUEST', 'SECTOR', 'sec_ev1', 'REQUESTED', '{\"duration_min\": 30}', '2026-12-12 19:33:50'),
('log_ef5fcb5bd0ef', 'frm_souss_nord', 'usr_youssef', 'START_MANUAL', 'SECTOR', 'sec_ev1', 'ACCEPTED', '{\"duration_min\": 30}', '2026-12-12 18:16:39'),
('log_f913092ae5e6', 'frm_souss_nord', 'usr_rachid', 'START_MANUAL', 'SECTOR', 'sec_ev1', 'ACCEPTED', '{\"duration_min\": 30}', '2026-12-12 19:26:51');

-- --------------------------------------------------------

--
-- Structure de la table `alerts`
--

CREATE TABLE `alerts` (
  `id` varchar(50) NOT NULL,
  `farm_id` varchar(50) NOT NULL,
  `sector_id` varchar(50) DEFAULT NULL,
  `alert_type` varchar(60) NOT NULL,
  `severity` enum('INFO','WARNING','CRITICAL') NOT NULL,
  `message` text NOT NULL,
  `status` enum('NEW','ACKNOWLEDGED','RESOLVED') NOT NULL,
  `created_at` datetime NOT NULL,
  `resolved_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `alerts`
--

INSERT INTO `alerts` (`id`, `farm_id`, `sector_id`, `alert_type`, `severity`, `message`, `status`, `created_at`, `resolved_at`) VALUES
('alt_5e51859d44ab', 'frm_souss_nord', NULL, 'SAFETY_LOCK', 'CRITICAL', 'Arrêt d\'urgence', 'RESOLVED', '2026-12-12 18:02:42', '2026-12-12 18:03:22'),
('alt_5f984a7d9f61', 'frm_souss_nord', NULL, 'ARRET_URGENCE', 'CRITICAL', 'Arrêt d\'urgence manuel', 'RESOLVED', '2026-12-12 19:34:47', '2026-12-12 19:34:50');

-- --------------------------------------------------------

--
-- Structure de la table `commands`
--

CREATE TABLE `commands` (
  `id` varchar(50) NOT NULL,
  `farm_id` varchar(50) NOT NULL,
  `sector_id` varchar(50) DEFAULT NULL,
  `run_id` varchar(50) DEFAULT NULL,
  `requested_by` varchar(50) DEFAULT NULL,
  `command_type` enum('START','STOP','EMERGENCY_STOP','RESET_LOCK','SET_SCHEDULE','SYNC_CLOCK') NOT NULL,
  `payload` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`payload`)),
  `status` enum('PENDING','SENT','CONFIRMED','REJECTED','TIMEOUT') NOT NULL,
  `response_message` text DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `confirmed_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `commands`
--

INSERT INTO `commands` (`id`, `farm_id`, `sector_id`, `run_id`, `requested_by`, `command_type`, `payload`, `status`, `response_message`, `created_at`, `confirmed_at`) VALUES
('cmd_0196e0361cb1', 'frm_souss_nord', 'sec_ev1', 'run_a3a637788837', 'usr_rachid', 'START', '{\"duration_min\": 30}', 'CONFIRMED', NULL, '2026-12-12 19:25:50', '2026-12-12 19:25:52'),
('cmd_03b47875d1fb', 'frm_souss_nord', 'sec_ev1', 'run_3de7481f814c', 'usr_rachid', 'STOP', NULL, 'CONFIRMED', NULL, '2026-12-12 19:06:51', '2026-12-12 19:06:51'),
('cmd_0b2eae05a6d9', 'frm_souss_nord', NULL, NULL, 'usr_rachid', 'EMERGENCY_STOP', NULL, 'CONFIRMED', NULL, '2026-12-12 19:34:47', '2026-12-12 19:34:47'),
('cmd_1827be076d13', 'frm_souss_nord', NULL, NULL, 'usr_rachid', 'EMERGENCY_STOP', NULL, 'CONFIRMED', NULL, '2026-12-12 18:02:42', '2026-12-12 18:02:42'),
('cmd_1f32d47d30c8', 'frm_souss_nord', 'sec_ev1', 'run_2db929bff0e5', 'usr_rachid', 'START', '{\"duration_min\": 30}', 'CONFIRMED', NULL, '2026-12-12 19:26:28', '2026-12-12 19:26:30'),
('cmd_20fea9b52eb6', 'frm_souss_nord', 'sec_ev1', 'run_cdfa49670637', 'usr_rachid', 'START', '{\"duration_min\": 30}', 'CONFIRMED', NULL, '2026-12-13 09:00:42', '2026-12-13 09:00:44'),
('cmd_290eb0805d74', 'frm_souss_nord', 'sec_ev1', 'run_29cb2f3c4162', 'usr_rachid', 'STOP', NULL, 'CONFIRMED', NULL, '2026-12-12 19:27:41', '2026-12-12 19:27:41'),
('cmd_2fc3ab3c2e15', 'frm_souss_nord', 'sec_ev1', 'run_3de7481f814c', 'usr_youssef', 'START', '{\"duration_min\": 30}', 'CONFIRMED', NULL, '2026-12-12 19:06:29', '2026-12-12 19:06:31'),
('cmd_37e964f49fd5', 'frm_souss_nord', 'sec_ev1', 'run_7bd7831b11a1', 'usr_rachid', 'STOP', NULL, 'CONFIRMED', NULL, '2026-12-12 19:29:16', '2026-12-12 19:29:16'),
('cmd_392b6224f5a1', 'frm_souss_nord', NULL, NULL, 'usr_rachid', 'EMERGENCY_STOP', NULL, 'CONFIRMED', NULL, '2026-12-12 18:02:46', '2026-12-12 18:02:46'),
('cmd_4104ef0ed565', 'frm_souss_nord', 'sec_ev1', 'run_a3a637788837', 'usr_rachid', 'STOP', NULL, 'CONFIRMED', NULL, '2026-12-12 19:26:00', '2026-12-12 19:26:00'),
('cmd_42821f288314', 'frm_souss_nord', 'sec_ev1', 'run_fc8198ead56d', 'usr_youssef', 'START', '{\"duration_min\": 30}', 'CONFIRMED', NULL, '2026-12-12 19:07:29', '2026-12-12 19:07:31'),
('cmd_4e3fd2b6bfbd', 'frm_souss_nord', 'sec_ev1', 'run_99ea5971545f', 'usr_youssef', 'STOP', NULL, 'CONFIRMED', NULL, '2026-12-12 18:16:49', '2026-12-12 18:16:49'),
('cmd_52bc889029a2', 'frm_souss_nord', 'sec_ev1', 'run_2d059a068882', 'usr_rachid', 'STOP', NULL, 'CONFIRMED', NULL, '2026-12-12 19:26:54', '2026-12-12 19:26:54'),
('cmd_5a40dcc53f27', 'frm_souss_nord', 'sec_ev1', 'run_43c16fc74f4b', 'usr_rachid', 'START', '{\"duration_min\": 30}', 'CONFIRMED', NULL, '2026-12-12 18:04:09', '2026-12-12 18:04:11'),
('cmd_6bfd562564d4', 'frm_souss_nord', 'sec_ev1', 'run_2db929bff0e5', 'usr_rachid', 'STOP', NULL, 'CONFIRMED', NULL, '2026-12-12 19:26:49', '2026-12-12 19:26:49'),
('cmd_6e0a8be365eb', 'frm_souss_nord', 'sec_ev1', 'run_a4b5b669ce3c', 'usr_rachid', 'START', '{\"duration_min\": 30}', 'SENT', NULL, '2026-12-12 19:27:01', NULL),
('cmd_735802482db5', 'frm_souss_nord', 'sec_ev2', 'run_bff8d3d7c45d', 'usr_rachid', 'STOP', NULL, 'CONFIRMED', NULL, '2026-12-12 19:03:05', '2026-12-12 19:03:05'),
('cmd_7a1a50afe064', 'frm_souss_nord', 'sec_ev2', 'run_2091683ea994', 'usr_rachid', 'START', '{\"duration_min\": 40}', 'CONFIRMED', NULL, '2026-12-12 19:02:34', '2026-12-12 19:02:36'),
('cmd_801cdc4d071d', 'frm_souss_nord', 'sec_ev3', 'run_0a9bf76bcf9f', 'usr_rachid', 'STOP', NULL, 'CONFIRMED', NULL, '2026-12-12 18:29:27', '2026-12-12 18:29:27'),
('cmd_8411c4ee356e', 'frm_souss_nord', 'sec_ev1', 'run_2d059a068882', 'usr_rachid', 'START', '{\"duration_min\": 30}', 'CONFIRMED', NULL, '2026-12-12 19:26:51', '2026-12-12 19:26:53'),
('cmd_85422cfe98a9', 'frm_souss_nord', 'sec_ev1', NULL, 'usr_rachid', 'SET_SCHEDULE', '{\"start_time\": \"06:00\", \"duration_min\": 30, \"weekdays_mask\": 21, \"enabled\": true, \"confirmed_at\": \"2026-12-13T09:01:06.641019\"}', 'CONFIRMED', NULL, '2026-12-13 09:01:06', '2026-12-13 09:01:06'),
('cmd_897768879bef', 'frm_souss_nord', 'sec_ev1', 'run_99ea5971545f', 'usr_youssef', 'START', '{\"duration_min\": 30}', 'CONFIRMED', NULL, '2026-12-12 18:16:40', '2026-12-12 18:16:42'),
('cmd_8bc67a7e0fb8', 'frm_souss_nord', 'sec_ev1', 'run_29cb2f3c4162', 'usr_rachid', 'START', '{\"duration_min\": 30}', 'SENT', NULL, '2026-12-12 19:27:39', NULL),
('cmd_9a2468854198', 'frm_souss_nord', 'sec_ev2', 'run_bff8d3d7c45d', 'usr_rachid', 'START', '{\"duration_min\": 40}', 'CONFIRMED', NULL, '2026-12-12 19:02:51', '2026-12-12 19:02:53'),
('cmd_9f1428ba17f2', 'frm_souss_nord', 'sec_ev2', 'run_2091683ea994', 'usr_rachid', 'STOP', NULL, 'CONFIRMED', NULL, '2026-12-12 19:02:49', '2026-12-12 19:02:49'),
('cmd_b22099a289b1', 'frm_souss_nord', 'sec_ev3', 'run_0a9bf76bcf9f', 'usr_rachid', 'START', '{\"duration_min\": 65}', 'CONFIRMED', NULL, '2026-12-12 18:29:06', '2026-12-12 18:29:08'),
('cmd_b7fd91305e69', 'frm_souss_nord', 'sec_ev1', 'run_43c16fc74f4b', 'usr_rachid', 'STOP', NULL, 'CONFIRMED', NULL, '2026-12-12 18:04:15', '2026-12-12 18:04:15'),
('cmd_c20e1ac29c28', 'frm_souss_nord', NULL, NULL, 'usr_rachid', 'RESET_LOCK', NULL, 'CONFIRMED', NULL, '2026-12-12 18:03:22', '2026-12-12 18:03:22'),
('cmd_cc477df7878e', 'frm_souss_nord', 'sec_ev3', 'run_975b8298a973', 'usr_rachid', 'START', '{\"duration_min\": 65}', 'CONFIRMED', NULL, '2026-12-12 18:29:34', '2026-12-12 18:29:36'),
('cmd_d2886155a8b7', 'frm_souss_nord', 'sec_ev1', 'run_cdfa49670637', 'usr_rachid', 'STOP', NULL, 'CONFIRMED', NULL, '2026-12-13 09:00:58', '2026-12-13 09:00:58'),
('cmd_d42440dcef7b', 'frm_souss_nord', 'sec_ev1', 'run_163821291a7a', 'usr_youssef', 'START', '{\"duration_min\": 30}', 'CONFIRMED', NULL, '2026-12-12 19:34:10', '2026-12-12 19:34:12'),
('cmd_d4d316443f05', 'frm_souss_nord', NULL, NULL, 'usr_rachid', 'RESET_LOCK', NULL, 'CONFIRMED', NULL, '2026-12-12 19:34:50', '2026-12-12 19:34:50'),
('cmd_eb604c276711', 'frm_souss_nord', 'sec_ev1', 'run_a4b5b669ce3c', 'usr_rachid', 'STOP', NULL, 'CONFIRMED', NULL, '2026-12-12 19:27:01', '2026-12-12 19:27:01'),
('cmd_ecd9da945079', 'frm_souss_nord', 'sec_ev1', 'run_3229c86a5747', 'usr_youssef', 'START', '{\"duration_min\": 30}', 'CONFIRMED', NULL, '2026-12-13 09:03:01', '2026-12-13 09:03:03'),
('cmd_f646b24ac92b', 'frm_souss_nord', 'sec_ev1', 'run_7bd7831b11a1', 'usr_rachid', 'START', '{\"duration_min\": 30}', 'CONFIRMED', NULL, '2026-12-12 19:29:08', '2026-12-12 19:29:10'),
('cmd_f64be80226f7', 'frm_souss_nord', 'sec_ev3', 'run_975b8298a973', 'usr_rachid', 'STOP', NULL, 'CONFIRMED', NULL, '2026-12-12 18:29:37', '2026-12-12 18:29:37');

-- --------------------------------------------------------

--
-- Structure de la table `farms`
--

CREATE TABLE `farms` (
  `id` varchar(50) NOT NULL,
  `owner_id` varchar(50) NOT NULL,
  `name` varchar(120) NOT NULL,
  `location` varchar(120) NOT NULL,
  `timezone` varchar(64) NOT NULL,
  `operating_mode` enum('SIMULATION','IOT') NOT NULL,
  `reservoir_capacity_m3` decimal(10,2) NOT NULL,
  `reservoir_volume_m3` decimal(10,2) NOT NULL,
  `nominal_pressure_bar` decimal(5,2) NOT NULL,
  `current_pressure_bar` decimal(5,2) NOT NULL,
  `pump_capacity_m3h` decimal(6,2) NOT NULL,
  `pump_efficiency` decimal(4,2) NOT NULL,
  `leakage_m3h` decimal(6,2) NOT NULL,
  `pump_on` tinyint(1) NOT NULL,
  `radio_connected` tinyint(1) NOT NULL,
  `filter_fault` tinyint(1) NOT NULL,
  `pump_fault` tinyint(1) NOT NULL,
  `safety_locked` tinyint(1) NOT NULL,
  `safety_lock_reason` varchar(255) DEFAULT NULL,
  `created_at` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `farms`
--

INSERT INTO `farms` (`id`, `owner_id`, `name`, `location`, `timezone`, `operating_mode`, `reservoir_capacity_m3`, `reservoir_volume_m3`, `nominal_pressure_bar`, `current_pressure_bar`, `pump_capacity_m3h`, `pump_efficiency`, `leakage_m3h`, `pump_on`, `radio_connected`, `filter_fault`, `pump_fault`, `safety_locked`, `safety_lock_reason`, `created_at`) VALUES
('frm_souss_nord', 'usr_rachid', 'Domaine Souss Nord', 'Souss-Massa, Maroc', 'Africa/Casablanca', 'SIMULATION', 200.00, 109.18, 2.40, 0.00, 25.00, 0.70, 0.00, 0, 1, 0, 0, 0, NULL, '2026-12-12 17:49:19');

-- --------------------------------------------------------

--
-- Structure de la table `farm_members`
--

CREATE TABLE `farm_members` (
  `id` varchar(50) NOT NULL,
  `farm_id` varchar(50) NOT NULL,
  `user_id` varchar(50) NOT NULL,
  `invited_by` varchar(50) NOT NULL,
  `status` enum('INVITED','ACTIVE','SUSPENDED') NOT NULL,
  `job_title` varchar(100) DEFAULT NULL,
  `can_view_history` tinyint(1) NOT NULL,
  `can_view_alerts` tinyint(1) NOT NULL,
  `invitation_token_hash` varchar(255) DEFAULT NULL,
  `invitation_expires_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `farm_members`
--

INSERT INTO `farm_members` (`id`, `farm_id`, `user_id`, `invited_by`, `status`, `job_title`, `can_view_history`, `can_view_alerts`, `invitation_token_hash`, `invitation_expires_at`) VALUES
('mem_0b7fbf4c218c', 'frm_souss_nord', 'usr_7c7c59426ccb', 'usr_rachid', 'INVITED', 'TecERQBnicien irrigation', 1, 1, 'o2lbjHtTeEFSm-8zcMcSYQ1eCs-5CyJW', '2026-12-19 19:03:52'),
('mem_460dd5af0cee', 'frm_souss_nord', 'usr_1f5c3c0644c4', 'usr_rachid', 'INVITED', 'Technicien irrigation', 1, 1, 'k9mpVNAB0GE0J_4AFXZXSuIilvB1tU42', '2026-12-20 09:01:35'),
('mem_youssef', 'frm_souss_nord', 'usr_youssef', 'usr_rachid', 'ACTIVE', 'Technicien irrigation', 1, 1, NULL, NULL);

-- --------------------------------------------------------

--
-- Structure de la table `irrigation_runs`
--

CREATE TABLE `irrigation_runs` (
  `id` varchar(50) NOT NULL,
  `farm_id` varchar(50) NOT NULL,
  `sector_id` varchar(50) NOT NULL,
  `initiated_by` varchar(50) DEFAULT NULL,
  `mode` enum('MANUAL','AUTOMATIC') NOT NULL,
  `status` enum('REQUESTED','QUEUED','OPENING_VALVE','IRRIGATING','STOPPING_PUMP','CLOSING_VALVE','COMPLETED','CANCELLED','FAILED') NOT NULL,
  `planned_duration_min` int(11) NOT NULL,
  `actual_duration_min` decimal(10,2) DEFAULT NULL,
  `estimated_volume_m3` decimal(12,3) DEFAULT NULL,
  `estimated_energy_kwh` decimal(12,3) DEFAULT NULL,
  `provenance` enum('SIMULATED','REAL','ESTIMATED') NOT NULL,
  `failure_reason` varchar(255) DEFAULT NULL,
  `started_at` datetime DEFAULT NULL,
  `ended_at` datetime DEFAULT NULL,
  `created_at` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `irrigation_runs`
--

INSERT INTO `irrigation_runs` (`id`, `farm_id`, `sector_id`, `initiated_by`, `mode`, `status`, `planned_duration_min`, `actual_duration_min`, `estimated_volume_m3`, `estimated_energy_kwh`, `provenance`, `failure_reason`, `started_at`, `ended_at`, `created_at`) VALUES
('run_0a9bf76bcf9f', 'frm_souss_nord', 'sec_ev3', 'usr_rachid', 'MANUAL', 'COMPLETED', 65, 18.00, 6.606, 0.630, 'SIMULATED', NULL, '2026-12-12 18:29:06', '2026-12-12 18:29:28', '2026-12-12 18:29:06'),
('run_163821291a7a', 'frm_souss_nord', 'sec_ev1', 'usr_youssef', 'MANUAL', 'COMPLETED', 30, 30.00, 9.990, 0.000, 'SIMULATED', NULL, '2026-12-12 19:34:10', '2026-12-12 19:34:45', '2026-12-12 19:33:50'),
('run_2091683ea994', 'frm_souss_nord', 'sec_ev2', 'usr_rachid', 'MANUAL', 'COMPLETED', 40, 12.00, 3.600, 0.348, 'SIMULATED', NULL, '2026-12-12 19:02:34', '2026-12-12 19:02:49', '2026-12-12 19:02:33'),
('run_29cb2f3c4162', 'frm_souss_nord', 'sec_ev1', 'usr_rachid', 'MANUAL', 'COMPLETED', 30, 0.00, 0.000, 0.000, 'SIMULATED', NULL, '2026-12-12 19:27:39', '2026-12-12 19:27:41', '2026-12-12 19:27:39'),
('run_2d059a068882', 'frm_souss_nord', 'sec_ev1', 'usr_rachid', 'MANUAL', 'COMPLETED', 30, 0.00, 0.000, 0.000, 'SIMULATED', NULL, '2026-12-12 19:26:51', '2026-12-12 19:26:54', '2026-12-12 19:26:51'),
('run_2db929bff0e5', 'frm_souss_nord', 'sec_ev1', 'usr_rachid', 'MANUAL', 'COMPLETED', 30, 18.00, 5.994, 0.000, 'SIMULATED', NULL, '2026-12-12 19:26:28', '2026-12-12 19:26:49', '2026-12-12 19:26:27'),
('run_3229c86a5747', 'frm_souss_nord', 'sec_ev1', 'usr_youssef', 'MANUAL', 'COMPLETED', 30, 30.00, 9.990, 0.000, 'SIMULATED', NULL, '2026-12-13 09:03:01', '2026-12-13 09:03:36', '2026-12-13 09:02:45'),
('run_3de7481f814c', 'frm_souss_nord', 'sec_ev1', 'usr_youssef', 'MANUAL', 'COMPLETED', 30, 19.00, 6.327, 0.608, 'SIMULATED', NULL, '2026-12-12 19:06:29', '2026-12-12 19:06:51', '2026-12-12 19:06:28'),
('run_43c16fc74f4b', 'frm_souss_nord', 'sec_ev1', 'usr_rachid', 'MANUAL', 'COMPLETED', 30, 4.00, 1.332, 0.128, 'SIMULATED', NULL, '2026-12-12 18:04:09', '2026-12-12 18:04:16', '2026-12-12 18:04:08'),
('run_7bd7831b11a1', 'frm_souss_nord', 'sec_ev1', 'usr_rachid', 'MANUAL', 'COMPLETED', 30, 6.00, 1.998, 0.000, 'SIMULATED', NULL, '2026-12-12 19:29:08', '2026-12-12 19:29:17', '2026-12-12 19:29:07'),
('run_975b8298a973', 'frm_souss_nord', 'sec_ev3', 'usr_rachid', 'MANUAL', 'COMPLETED', 65, 0.00, 0.000, 0.000, 'SIMULATED', NULL, '2026-12-12 18:29:34', '2026-12-12 18:29:37', '2026-12-12 18:29:33'),
('run_99ea5971545f', 'frm_souss_nord', 'sec_ev1', 'usr_youssef', 'MANUAL', 'COMPLETED', 30, 6.00, 1.998, 0.192, 'SIMULATED', NULL, '2026-12-12 18:16:40', '2026-12-12 18:16:49', '2026-12-12 18:16:39'),
('run_a3a637788837', 'frm_souss_nord', 'sec_ev1', 'usr_rachid', 'MANUAL', 'COMPLETED', 30, 8.00, 2.664, 0.000, 'SIMULATED', NULL, '2026-12-12 19:25:50', '2026-12-12 19:26:01', '2026-12-12 19:25:49'),
('run_a4b5b669ce3c', 'frm_souss_nord', 'sec_ev1', 'usr_rachid', 'MANUAL', 'COMPLETED', 30, 0.00, 0.000, 0.000, 'SIMULATED', NULL, '2026-12-12 19:27:01', '2026-12-12 19:27:02', '2026-12-12 19:27:00'),
('run_bff8d3d7c45d', 'frm_souss_nord', 'sec_ev2', 'usr_rachid', 'MANUAL', 'COMPLETED', 40, 11.00, 3.300, 0.319, 'SIMULATED', NULL, '2026-12-12 19:02:51', '2026-12-12 19:03:06', '2026-12-12 19:02:51'),
('run_cdfa49670637', 'frm_souss_nord', 'sec_ev1', 'usr_rachid', 'MANUAL', 'COMPLETED', 30, 13.00, 4.329, 0.000, 'SIMULATED', NULL, '2026-12-13 09:00:42', '2026-12-13 09:00:59', '2026-12-13 09:00:41'),
('run_fc8198ead56d', 'frm_souss_nord', 'sec_ev1', 'usr_youssef', 'MANUAL', 'COMPLETED', 30, 30.00, 9.990, 0.960, 'SIMULATED', NULL, '2026-12-12 19:07:29', '2026-12-12 19:08:04', '2026-12-12 19:07:29');

-- --------------------------------------------------------

--
-- Structure de la table `schedules`
--

CREATE TABLE `schedules` (
  `id` varchar(50) NOT NULL,
  `farm_id` varchar(50) NOT NULL,
  `sector_id` varchar(50) NOT NULL,
  `created_by` varchar(50) NOT NULL,
  `start_time` time NOT NULL,
  `duration_min` int(11) NOT NULL,
  `weekdays_mask` int(11) NOT NULL,
  `enabled` tinyint(1) NOT NULL,
  `synced` tinyint(1) NOT NULL,
  `confirmed_config` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`confirmed_config`)),
  `updated_at` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `schedules`
--

INSERT INTO `schedules` (`id`, `farm_id`, `sector_id`, `created_by`, `start_time`, `duration_min`, `weekdays_mask`, `enabled`, `synced`, `confirmed_config`, `updated_at`) VALUES
('sch_cee15431531c', 'frm_souss_nord', 'sec_ev2', 'usr_rachid', '06:30:00', 45, 21, 0, 0, NULL, '2026-12-12 17:49:19'),
('sch_cef60f9045e1', 'frm_souss_nord', 'sec_ev1', 'usr_rachid', '06:00:00', 30, 21, 1, 0, '{\"start_time\": \"06:00\", \"duration_min\": 30, \"weekdays_mask\": 21, \"enabled\": true, \"confirmed_at\": \"2026-12-13T09:01:06.641019\"}', '2026-12-13 09:01:11'),
('sch_dc5bddae2681', 'frm_souss_nord', 'sec_ev3', 'usr_rachid', '07:15:00', 60, 21, 0, 0, NULL, '2026-12-12 17:49:19');

-- --------------------------------------------------------

--
-- Structure de la table `sectors`
--

CREATE TABLE `sectors` (
  `id` varchar(50) NOT NULL,
  `farm_id` varchar(50) NOT NULL,
  `code` varchar(10) NOT NULL,
  `name` varchar(100) NOT NULL,
  `crop` varchar(100) NOT NULL,
  `area_ha` decimal(10,2) NOT NULL,
  `nominal_flow_m3h` decimal(10,2) NOT NULL,
  `irrigation_mode` enum('MANUAL','AUTOMATIC') NOT NULL,
  `authorized_manual_duration_min` int(11) NOT NULL,
  `soil_humidity_pct` decimal(5,2) NOT NULL,
  `battery_pct` int(11) NOT NULL,
  `valve_open` tinyint(1) NOT NULL,
  `valve_stuck` tinyint(1) NOT NULL,
  `radio_online` tinyint(1) NOT NULL,
  `status` enum('IDLE','REQUESTED','QUEUED','OPENING_VALVE','IRRIGATING','STOPPING_PUMP','CLOSING_VALVE','FAULT') NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `sectors`
--

INSERT INTO `sectors` (`id`, `farm_id`, `code`, `name`, `crop`, `area_ha`, `nominal_flow_m3h`, `irrigation_mode`, `authorized_manual_duration_min`, `soil_humidity_pct`, `battery_pct`, `valve_open`, `valve_stuck`, `radio_online`, `status`) VALUES
('sec_ev1', 'frm_souss_nord', 'EV1', 'Secteur 1', 'Tomate', 2.00, 20.00, 'MANUAL', 30, 38.00, 100, 0, 0, 1, 'IDLE'),
('sec_ev2', 'frm_souss_nord', 'EV2', 'Secteur 2', 'Tomate', 2.50, 18.00, 'AUTOMATIC', 45, 23.00, 100, 0, 0, 1, 'IDLE'),
('sec_ev3', 'frm_souss_nord', 'EV3', 'Secteur 3', 'Poivron', 3.50, 22.00, 'MANUAL', 60, 44.00, 100, 0, 0, 1, 'IDLE');

-- --------------------------------------------------------

--
-- Structure de la table `sector_permissions`
--

CREATE TABLE `sector_permissions` (
  `id` varchar(50) NOT NULL,
  `farm_member_id` varchar(50) NOT NULL,
  `sector_id` varchar(50) NOT NULL,
  `can_view` tinyint(1) NOT NULL,
  `can_start_manual` tinyint(1) NOT NULL,
  `can_stop` tinyint(1) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `sector_permissions`
--

INSERT INTO `sector_permissions` (`id`, `farm_member_id`, `sector_id`, `can_view`, `can_start_manual`, `can_stop`) VALUES
('prm_15f178614233', 'mem_460dd5af0cee', 'sec_ev3', 1, 0, 0),
('prm_404563ceaae5', 'mem_460dd5af0cee', 'sec_ev1', 1, 1, 0),
('prm_4ede6dda2351', 'mem_0b7fbf4c218c', 'sec_ev2', 1, 0, 0),
('prm_6a66ea89ca1c', 'mem_youssef', 'sec_ev1', 1, 1, 1),
('prm_7876962f2108', 'mem_youssef', 'sec_ev3', 0, 0, 0),
('prm_afbc1573da74', 'mem_youssef', 'sec_ev2', 1, 0, 0),
('prm_b08f79e98f86', 'mem_460dd5af0cee', 'sec_ev2', 1, 1, 0),
('prm_c2c7fce3e72f', 'mem_0b7fbf4c218c', 'sec_ev3', 1, 0, 0),
('prm_fb810db9fb1d', 'mem_0b7fbf4c218c', 'sec_ev1', 1, 0, 0);

-- --------------------------------------------------------

--
-- Structure de la table `users`
--

CREATE TABLE `users` (
  `id` varchar(50) NOT NULL,
  `name` varchar(120) NOT NULL,
  `email` varchar(190) NOT NULL,
  `password_hash` varchar(255) DEFAULT NULL,
  `role` enum('ADMIN','USER') NOT NULL,
  `status` enum('INVITED','ACTIVE','SUSPENDED') NOT NULL,
  `phone` varchar(30) DEFAULT NULL,
  `locale` varchar(10) NOT NULL,
  `reset_token_hash` varchar(255) DEFAULT NULL,
  `reset_token_expires_at` datetime DEFAULT NULL,
  `created_at` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `users`
--

INSERT INTO `users` (`id`, `name`, `email`, `password_hash`, `role`, `status`, `phone`, `locale`, `reset_token_hash`, `reset_token_expires_at`, `created_at`) VALUES
('usr_1f5c3c0644c4', 'ali', 'ali@domaine.com', NULL, 'USER', 'INVITED', NULL, 'fr', NULL, NULL, '2026-12-13 09:01:35'),
('usr_7c7c59426ccb', 'soufiane', 'vezf@gfehiopv.com', NULL, 'USER', 'INVITED', NULL, 'fr', NULL, NULL, '2026-12-12 19:03:52'),
('usr_rachid', 'Rachid', 'rachid@domaine-souss.ma', '$2b$12$rh3oT94rZ70CzJ1gKq.Afeptkt.ikPgUco6p2Qot5eeZxBQ/9mRZW', 'ADMIN', 'ACTIVE', NULL, 'fr', NULL, NULL, '2026-12-12 17:49:19'),
('usr_youssef', 'Youssef', 'youssef@domaine-souss.ma', '$2b$12$wrWIi8thrCmNcqDRp5dtnO7zaANjtkDEb1Q2.NFdKaWUZw4Gi8MXG', 'USER', 'ACTIVE', NULL, 'fr', NULL, NULL, '2026-12-12 17:49:19');

--
-- Index pour les tables déchargées
--

--
-- Index pour la table `activity_logs`
--
ALTER TABLE `activity_logs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `farm_id` (`farm_id`),
  ADD KEY `actor_id` (`actor_id`);

--
-- Index pour la table `alerts`
--
ALTER TABLE `alerts`
  ADD PRIMARY KEY (`id`),
  ADD KEY `farm_id` (`farm_id`),
  ADD KEY `sector_id` (`sector_id`);

--
-- Index pour la table `commands`
--
ALTER TABLE `commands`
  ADD PRIMARY KEY (`id`),
  ADD KEY `farm_id` (`farm_id`),
  ADD KEY `sector_id` (`sector_id`),
  ADD KEY `run_id` (`run_id`),
  ADD KEY `requested_by` (`requested_by`);

--
-- Index pour la table `farms`
--
ALTER TABLE `farms`
  ADD PRIMARY KEY (`id`),
  ADD KEY `owner_id` (`owner_id`);

--
-- Index pour la table `farm_members`
--
ALTER TABLE `farm_members`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `farm_id` (`farm_id`,`user_id`),
  ADD KEY `user_id` (`user_id`),
  ADD KEY `invited_by` (`invited_by`);

--
-- Index pour la table `irrigation_runs`
--
ALTER TABLE `irrigation_runs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `farm_id` (`farm_id`),
  ADD KEY `sector_id` (`sector_id`),
  ADD KEY `initiated_by` (`initiated_by`);

--
-- Index pour la table `schedules`
--
ALTER TABLE `schedules`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `sector_id` (`sector_id`),
  ADD KEY `farm_id` (`farm_id`),
  ADD KEY `created_by` (`created_by`);

--
-- Index pour la table `sectors`
--
ALTER TABLE `sectors`
  ADD PRIMARY KEY (`id`),
  ADD KEY `farm_id` (`farm_id`);

--
-- Index pour la table `sector_permissions`
--
ALTER TABLE `sector_permissions`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `farm_member_id` (`farm_member_id`,`sector_id`),
  ADD KEY `sector_id` (`sector_id`);

--
-- Index pour la table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `ix_users_email` (`email`);

--
-- Contraintes pour les tables déchargées
--

--
-- Contraintes pour la table `activity_logs`
--
ALTER TABLE `activity_logs`
  ADD CONSTRAINT `activity_logs_ibfk_1` FOREIGN KEY (`farm_id`) REFERENCES `farms` (`id`),
  ADD CONSTRAINT `activity_logs_ibfk_2` FOREIGN KEY (`actor_id`) REFERENCES `users` (`id`);

--
-- Contraintes pour la table `alerts`
--
ALTER TABLE `alerts`
  ADD CONSTRAINT `alerts_ibfk_1` FOREIGN KEY (`farm_id`) REFERENCES `farms` (`id`),
  ADD CONSTRAINT `alerts_ibfk_2` FOREIGN KEY (`sector_id`) REFERENCES `sectors` (`id`);

--
-- Contraintes pour la table `commands`
--
ALTER TABLE `commands`
  ADD CONSTRAINT `commands_ibfk_1` FOREIGN KEY (`farm_id`) REFERENCES `farms` (`id`),
  ADD CONSTRAINT `commands_ibfk_2` FOREIGN KEY (`sector_id`) REFERENCES `sectors` (`id`),
  ADD CONSTRAINT `commands_ibfk_3` FOREIGN KEY (`run_id`) REFERENCES `irrigation_runs` (`id`),
  ADD CONSTRAINT `commands_ibfk_4` FOREIGN KEY (`requested_by`) REFERENCES `users` (`id`);

--
-- Contraintes pour la table `farms`
--
ALTER TABLE `farms`
  ADD CONSTRAINT `farms_ibfk_1` FOREIGN KEY (`owner_id`) REFERENCES `users` (`id`);

--
-- Contraintes pour la table `farm_members`
--
ALTER TABLE `farm_members`
  ADD CONSTRAINT `farm_members_ibfk_1` FOREIGN KEY (`farm_id`) REFERENCES `farms` (`id`),
  ADD CONSTRAINT `farm_members_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `farm_members_ibfk_3` FOREIGN KEY (`invited_by`) REFERENCES `users` (`id`);

--
-- Contraintes pour la table `irrigation_runs`
--
ALTER TABLE `irrigation_runs`
  ADD CONSTRAINT `irrigation_runs_ibfk_1` FOREIGN KEY (`farm_id`) REFERENCES `farms` (`id`),
  ADD CONSTRAINT `irrigation_runs_ibfk_2` FOREIGN KEY (`sector_id`) REFERENCES `sectors` (`id`),
  ADD CONSTRAINT `irrigation_runs_ibfk_3` FOREIGN KEY (`initiated_by`) REFERENCES `users` (`id`);

--
-- Contraintes pour la table `schedules`
--
ALTER TABLE `schedules`
  ADD CONSTRAINT `schedules_ibfk_1` FOREIGN KEY (`farm_id`) REFERENCES `farms` (`id`),
  ADD CONSTRAINT `schedules_ibfk_2` FOREIGN KEY (`sector_id`) REFERENCES `sectors` (`id`),
  ADD CONSTRAINT `schedules_ibfk_3` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`);

--
-- Contraintes pour la table `sectors`
--
ALTER TABLE `sectors`
  ADD CONSTRAINT `sectors_ibfk_1` FOREIGN KEY (`farm_id`) REFERENCES `farms` (`id`);

--
-- Contraintes pour la table `sector_permissions`
--
ALTER TABLE `sector_permissions`
  ADD CONSTRAINT `sector_permissions_ibfk_1` FOREIGN KEY (`farm_member_id`) REFERENCES `farm_members` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `sector_permissions_ibfk_2` FOREIGN KEY (`sector_id`) REFERENCES `sectors` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
