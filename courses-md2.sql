-- phpMyAdmin SQL Dump
-- version 5.2.3
-- https://www.phpmyadmin.net/
--
-- Хост: MySQL-8.4
-- Время создания: Фев 19 2026 г., 07:35
-- Версия сервера: 8.4.6
-- Версия PHP: 8.4.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- База данных: `courses-md2`
--

-- --------------------------------------------------------

--
-- Структура таблицы `admins`
--

CREATE TABLE `admins` (
  `id` int NOT NULL,
  `email` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `password` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Дамп данных таблицы `admins`
--

INSERT INTO `admins` (`id`, `email`, `password`, `created_at`) VALUES
(1, 'admin@edu.com', '$2a$10$8pkJ.i2i4OFXUw6cjkhsZ.pSRZ8C1hmmUjKE/yzlOEj6VvxUuT28i', '2026-02-18 13:36:57.317');

-- --------------------------------------------------------

--
-- Структура таблицы `certificates`
--

CREATE TABLE `certificates` (
  `id` int NOT NULL,
  `order_id` int NOT NULL,
  `certificate_number` varchar(12) COLLATE utf8mb4_unicode_ci NOT NULL,
  `issued_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Дамп данных таблицы `certificates`
--

INSERT INTO `certificates` (`id`, `order_id`, `certificate_number`, `issued_at`) VALUES
(1, 4, 'EDUC25713401', '2026-02-18 14:35:55.113'),
(2, 1, 'EDUC25763921', '2026-02-18 14:36:08.642');

-- --------------------------------------------------------

--
-- Структура таблицы `courses`
--

CREATE TABLE `courses` (
  `id` int NOT NULL,
  `title` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `duration` int NOT NULL,
  `price` decimal(10,2) NOT NULL,
  `start_date` varchar(10) COLLATE utf8mb4_unicode_ci NOT NULL,
  `end_date` varchar(10) COLLATE utf8mb4_unicode_ci NOT NULL,
  `cover` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Дамп данных таблицы `courses`
--

INSERT INTO `courses` (`id`, `title`, `description`, `duration`, `price`, `start_date`, `end_date`, `cover`, `created_at`, `updated_at`) VALUES
(1, 'Веб-разработка с нуля', 'Полный курс по современной веб-разработке', 8, 4999.99, '01-09-2026', '30-11-2026', NULL, '2026-02-18 13:36:57.388', '2026-02-18 13:36:57.388'),
(2, 'Разработка программных модулей', 'Посвящен обучению созданию функционально законченных частей ПО на основе спецификаций', 8, 3199.99, '16-12-2026', '18-12-2026', 'mpic_8977be45-ac34-4bc7-bb2e-e4e437d8c796.jpg', '2026-02-18 14:26:18.093', '2026-02-18 14:26:18.093');

-- --------------------------------------------------------

--
-- Структура таблицы `lessons`
--

CREATE TABLE `lessons` (
  `id` int NOT NULL,
  `course_id` int NOT NULL,
  `title` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `content` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `video_url` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `duration` int NOT NULL,
  `position` int NOT NULL DEFAULT '0',
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Дамп данных таблицы `lessons`
--

INSERT INTO `lessons` (`id`, `course_id`, `title`, `content`, `video_url`, `duration`, `position`, `created_at`, `updated_at`) VALUES
(1, 1, 'Введение в HTML', 'Основы разметки HTML5', NULL, 2, 1, '2026-02-18 13:36:57.391', '2026-02-18 13:36:57.391'),
(2, 1, 'CSS и стили', 'Оформление страниц с помощью CSS3', NULL, 3, 2, '2026-02-18 13:36:57.394', '2026-02-18 13:36:57.394'),
(3, 1, 'JavaScript основы', 'Переменные, функции, события', NULL, 4, 3, '2026-02-18 13:36:57.395', '2026-02-18 13:36:57.395'),
(4, 2, 'Введение в программирование', 'Основные понятия: Введение в программирование\nАлгоритм: Пошаговая последовательность действий для достижения цели.\nЯзыки программирования: Инструменты, понятные человеку и преобразуемые (компилируемые/интерпретируемые) в машинные инструкции.\nСтруктуры данных: Способы хранения и организации информации (массивы, списки, стеки).\nОсновные конструкции: Переменные (хранение данных), операторы (действия), циклы (повторения), условные операторы (выбор).\nТекстовое содержание кода: Исходный код пишется в текстовых файлах (.cpp, .py, .java), которые содержат последовательность символов, исполняемых процессором.', 'https://super-tube.cc/video/v23189', 3, 1, '2026-02-18 14:28:34.670', '2026-02-18 14:29:06.216');

-- --------------------------------------------------------

--
-- Структура таблицы `order_pays`
--

CREATE TABLE `order_pays` (
  `id` int NOT NULL,
  `user_id` int NOT NULL,
  `course_id` int NOT NULL,
  `payment_status` enum('pending','success','failed') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pending',
  `enrolled_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Дамп данных таблицы `order_pays`
--

INSERT INTO `order_pays` (`id`, `user_id`, `course_id`, `payment_status`, `enrolled_at`) VALUES
(1, 1, 1, 'success', '2026-02-18 13:36:57.400'),
(2, 2, 1, 'pending', '2026-02-18 13:36:57.402'),
(3, 3, 1, 'failed', '2026-02-18 13:36:57.405'),
(4, 4, 1, 'success', '2026-02-18 14:18:04.050'),
(7, 5, 2, 'pending', '2026-02-18 14:58:21.788'),
(11, 1, 2, 'success', '2026-02-19 05:02:19.488');

-- --------------------------------------------------------

--
-- Структура таблицы `users`
--

CREATE TABLE `users` (
  `id` int NOT NULL,
  `email` varchar(200) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` text COLLATE utf8mb4_unicode_ci,
  `password` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Дамп данных таблицы `users`
--

INSERT INTO `users` (`id`, `email`, `name`, `password`, `created_at`) VALUES
(1, 'ivan@student.com', 'Иван Иванов', '$2a$10$UtKvvQG4eWoPt0nEEDhcbeCH8Qh8xE9t4RSPb2jEIBhUKJIBX43ee', '2026-02-18 13:36:57.379'),
(2, 'maria@student.com', 'Мария Петрова', '$2a$10$UtKvvQG4eWoPt0nEEDhcbeCH8Qh8xE9t4RSPb2jEIBhUKJIBX43ee', '2026-02-18 13:36:57.382'),
(3, 'alexey@student.com', 'Алексей Сидоров', '$2a$10$UtKvvQG4eWoPt0nEEDhcbeCH8Qh8xE9t4RSPb2jEIBhUKJIBX43ee', '2026-02-18 13:36:57.384'),
(4, 'misha@student.ru', 'Миша Мищенков', '$2a$10$MjN2dKTBEosoLmDwTZ/FCu56aAlfeK99kmKnVColq0Q2znr4NxFoS', '2026-02-18 14:17:47.624'),
(5, 'veniamin@student.com', 'Вениамин Олегович', '$2a$10$rh9tdPOsdB0zaPNOk6FuquaiohJvKsrHfSrfFwuH2IzwUXjxtoT82', '2026-02-18 14:55:31.614');

--
-- Индексы сохранённых таблиц
--

--
-- Индексы таблицы `admins`
--
ALTER TABLE `admins`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `admins_email_key` (`email`);

--
-- Индексы таблицы `certificates`
--
ALTER TABLE `certificates`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `certificates_order_id_key` (`order_id`),
  ADD UNIQUE KEY `certificates_certificate_number_key` (`certificate_number`);

--
-- Индексы таблицы `courses`
--
ALTER TABLE `courses`
  ADD PRIMARY KEY (`id`);

--
-- Индексы таблицы `lessons`
--
ALTER TABLE `lessons`
  ADD PRIMARY KEY (`id`),
  ADD KEY `lessons_course_id_fkey` (`course_id`);

--
-- Индексы таблицы `order_pays`
--
ALTER TABLE `order_pays`
  ADD PRIMARY KEY (`id`),
  ADD KEY `order_pays_user_id_fkey` (`user_id`),
  ADD KEY `order_pays_course_id_fkey` (`course_id`);

--
-- Индексы таблицы `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `users_email_key` (`email`);

--
-- AUTO_INCREMENT для сохранённых таблиц
--

--
-- AUTO_INCREMENT для таблицы `admins`
--
ALTER TABLE `admins`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT для таблицы `certificates`
--
ALTER TABLE `certificates`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT для таблицы `courses`
--
ALTER TABLE `courses`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT для таблицы `lessons`
--
ALTER TABLE `lessons`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT для таблицы `order_pays`
--
ALTER TABLE `order_pays`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=12;

--
-- AUTO_INCREMENT для таблицы `users`
--
ALTER TABLE `users`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- Ограничения внешнего ключа сохраненных таблиц
--

--
-- Ограничения внешнего ключа таблицы `certificates`
--
ALTER TABLE `certificates`
  ADD CONSTRAINT `certificates_order_id_fkey` FOREIGN KEY (`order_id`) REFERENCES `order_pays` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Ограничения внешнего ключа таблицы `lessons`
--
ALTER TABLE `lessons`
  ADD CONSTRAINT `lessons_course_id_fkey` FOREIGN KEY (`course_id`) REFERENCES `courses` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Ограничения внешнего ключа таблицы `order_pays`
--
ALTER TABLE `order_pays`
  ADD CONSTRAINT `order_pays_course_id_fkey` FOREIGN KEY (`course_id`) REFERENCES `courses` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  ADD CONSTRAINT `order_pays_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
