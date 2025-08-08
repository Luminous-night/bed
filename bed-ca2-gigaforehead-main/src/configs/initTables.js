const pool = require("../services/db");
const bcrypt = require("bcrypt");
const saltRounds = 10;

const callback = (error, results, fields) => {
  if (error) {
    console.error("Error creating tables:", error);
  } else {
    console.log("Tables created successfully");
  }
  process.exit();
};

bcrypt.hash("1234", saltRounds, (error, hash) => {
  if (error) {
    console.error("Error hashing password:", error);
    process.exit();
  }

  const SQLSTATEMENT = `
  DROP TABLE IF EXISTS Report;
  DROP TABLE IF EXISTS UserMission;
  DROP TABLE IF EXISTS Mission;
  DROP TABLE IF EXISTS Vulnerability;
  DROP TABLE IF EXISTS User;
  DROP TABLE IF EXISTS GuildRank;
  DROP TABLE IF EXISTS Guild;

  CREATE TABLE Guild (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL
  );

  CREATE TABLE GuildRank (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    required_reputation INT NOT NULL
  );

  CREATE TABLE User (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(255) NOT NULL UNIQUE,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    reputation INT DEFAULT 0,
    guild_id INT,
    guild_rank_id INT,
    created_on TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (guild_id) REFERENCES Guild(id),
    FOREIGN KEY (guild_rank_id) REFERENCES GuildRank(id)
  );

  CREATE TABLE Vulnerability (
    id INT AUTO_INCREMENT PRIMARY KEY,
    type VARCHAR(255) NOT NULL,
    description TEXT,
    points INT NOT NULL
  );

  CREATE TABLE Mission (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    objective_type VARCHAR(255) NOT NULL,
    required_count INT NOT NULL,
    reward_points INT NOT NULL
  );

  CREATE TABLE UserMission (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    mission_id INT NOT NULL,
    completed BOOLEAN DEFAULT FALSE,
    FOREIGN KEY (user_id) REFERENCES User(id),
    FOREIGN KEY (mission_id) REFERENCES Mission(id)
  );

  CREATE TABLE Report (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    vulnerability_id INT NOT NULL,
    status BOOLEAN NOT NULL DEFAULT 0,
    FOREIGN KEY (user_id) REFERENCES User(id),
    FOREIGN KEY (vulnerability_id) REFERENCES Vulnerability(id)
  );

  INSERT INTO Guild (name) VALUES ('The Lone Wolves'), ('Cyber Sentinels');

  INSERT INTO GuildRank (name, required_reputation) VALUES 
    ('Novice', 0),
    ('Hunter', 100),
    ('Elite', 250),
    ('Legendary', 500);

  INSERT INTO User (username, email, password, guild_id, guild_rank_id) VALUES 
    ('admin', 'admin@guild.com', '${hash}', 1, 1);
  `;

  pool.query(SQLSTATEMENT, callback);
});
