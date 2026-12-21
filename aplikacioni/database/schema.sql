CREATE TABLE IF NOT EXISTS cities (
  id INT PRIMARY KEY, name VARCHAR(60) UNIQUE NOT NULL, lat DOUBLE NOT NULL, lng DOUBLE NOT NULL
);
CREATE TABLE IF NOT EXISTS categories (
  id INT PRIMARY KEY AUTO_INCREMENT, name VARCHAR(80) NOT NULL UNIQUE,
  keywords VARCHAR(500) NOT NULL DEFAULT '', image VARCHAR(120) NOT NULL DEFAULT 'tools',
  active BOOLEAN DEFAULT TRUE
);
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(80) NOT NULL,
  email VARCHAR(190) NOT NULL UNIQUE, password_hash VARCHAR(100) NOT NULL,
  role ENUM('client','pro','admin') NOT NULL, city_id INT NOT NULL,
  avatar VARCHAR(160), active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(city_id) REFERENCES cities(id)
);
CREATE TABLE IF NOT EXISTS professionals (
  user_id INT PRIMARY KEY, category_id INT NOT NULL,
  verified BOOLEAN DEFAULT FALSE, bio VARCHAR(1200) DEFAULT '',
  availability ENUM('free','busy','off') NOT NULL DEFAULT 'free',
  FOREIGN KEY(user_id) REFERENCES users(id), FOREIGN KEY(category_id) REFERENCES categories(id)
);
CREATE TABLE IF NOT EXISTS service_areas (
  pro_id INT, city_id INT, PRIMARY KEY(pro_id,city_id),
  FOREIGN KEY(pro_id) REFERENCES professionals(user_id), FOREIGN KEY(city_id) REFERENCES cities(id)
);
CREATE TABLE IF NOT EXISTS services (
  id INT PRIMARY KEY AUTO_INCREMENT, pro_id INT NOT NULL, name VARCHAR(120) NOT NULL,
  price DECIMAL(8,2) NOT NULL, active BOOLEAN DEFAULT TRUE,
  FOREIGN KEY(pro_id) REFERENCES professionals(user_id)
);
CREATE TABLE IF NOT EXISTS portfolio_images (
  id INT PRIMARY KEY AUTO_INCREMENT, pro_id INT NOT NULL, url VARCHAR(180) NOT NULL,
  FOREIGN KEY(pro_id) REFERENCES professionals(user_id)
);
CREATE TABLE IF NOT EXISTS bookings (
  id INT PRIMARY KEY AUTO_INCREMENT, client_id INT NOT NULL, pro_id INT NOT NULL,
  city_id INT NOT NULL, service VARCHAR(120) NOT NULL, price DECIMAL(8,2) NOT NULL,
  details VARCHAR(1200) NOT NULL, scheduled DATETIME NOT NULL, urgent BOOLEAN DEFAULT FALSE,
  status ENUM('pending','accepted','done','declined','cancelled') NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(client_id) REFERENCES users(id), FOREIGN KEY(pro_id) REFERENCES professionals(user_id),
  FOREIGN KEY(city_id) REFERENCES cities(id), INDEX (pro_id, scheduled), INDEX(client_id,status)
);
CREATE TABLE IF NOT EXISTS emergency_requests (
  id INT PRIMARY KEY AUTO_INCREMENT, client_id INT NOT NULL, city_id INT NOT NULL, category_id INT NOT NULL,
  details VARCHAR(1200) NOT NULL, status ENUM('open','claimed','cancelled') DEFAULT 'open',
  booking_id INT, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(client_id) REFERENCES users(id), FOREIGN KEY(city_id) REFERENCES cities(id),
  FOREIGN KEY(category_id) REFERENCES categories(id), FOREIGN KEY(booking_id) REFERENCES bookings(id)
);
CREATE TABLE IF NOT EXISTS reviews (
  id INT PRIMARY KEY AUTO_INCREMENT, booking_id INT NOT NULL UNIQUE, stars INT NOT NULL CHECK(stars BETWEEN 1 AND 5),
  comment VARCHAR(800) NOT NULL, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(booking_id) REFERENCES bookings(id)
);
CREATE TABLE IF NOT EXISTS favorites (
  client_id INT, pro_id INT, PRIMARY KEY(client_id, pro_id),
  FOREIGN KEY(client_id) REFERENCES users(id), FOREIGN KEY(pro_id) REFERENCES professionals(user_id)
);
CREATE TABLE IF NOT EXISTS notifications (
  id INT PRIMARY KEY AUTO_INCREMENT, user_id INT NOT NULL, description VARCHAR(300) NOT NULL, seen BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, FOREIGN KEY(user_id) REFERENCES users(id)
);
CREATE TABLE IF NOT EXISTS messages (
  id INT PRIMARY KEY AUTO_INCREMENT, sender INT NOT NULL, recipient INT NOT NULL, body VARCHAR(1600) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, FOREIGN KEY(sender) REFERENCES users(id), FOREIGN KEY(recipient) REFERENCES users(id)
);
CREATE TABLE IF NOT EXISTS reports (
  id INT PRIMARY KEY AUTO_INCREMENT, author_id INT NOT NULL, pro_id INT NOT NULL, reason VARCHAR(800) NOT NULL,
  resolved BOOLEAN DEFAULT FALSE, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(author_id) REFERENCES users(id), FOREIGN KEY(pro_id) REFERENCES professionals(user_id)
);
