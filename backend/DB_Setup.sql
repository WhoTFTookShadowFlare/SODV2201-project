CREATE DATABASE IF NOT EXISTS ResterauntMGMT;
use ResterauntMGMT;

-- Enum tables
CREATE TABLE IF NOT EXISTS FoodIngredients (
	`ID` INTEGER AUTO_INCREMENT PRIMARY KEY,
	`Name` VARCHAR(100) NOT NULL,

	CONSTRAINT `FoodIngredients_Name_isLower` CHECK (CRC32(`Name`) = CRC32(LOWER(`Name`))),
	CONSTRAINT `FoodIngredients_Name_noWhitespace` CHECK (INSTR(`Name`, ' ') = 0),
	CONSTRAINT `FoodIngredients_unique` UNIQUE (`Name`)
);

CREATE TABLE IF NOT EXISTS FoodTags (
	`ID` INTEGER AUTO_INCREMENT PRIMARY KEY,
	`Name` VARCHAR(25) NOT NULL,

	CONSTRAINT `FoodTags_Name_isLower` CHECK (CRC32(`Name`) = CRC32(LOWER(`Name`))),
	CONSTRAINT `FoodTags_Name_noWhitespace` CHECK (INSTR(`Name`, ' ') = 0),
	CONSTRAINT `FoodTags_unique` UNIQUE (`Name`)
);

CREATE TABLE IF NOT EXISTS UserType (
	`ID` INTEGER AUTO_INCREMENT PRIMARY KEY,
	`Name` VARCHAR(10) NOT NULL,

	CONSTRAINT `UserType_unique` UNIQUE (`Name`)
);

-- Data tables
CREATE TABLE IF NOT EXISTS Menu (
	`ID` INTEGER AUTO_INCREMENT PRIMARY KEY,
	`Name` VARCHAR(100) NOT NULL,
	`Price` DECIMAL(5, 2) NOT NULL,

	CONSTRAINT `Menu_Name_isLower` CHECK (CRC32(`Name`) = CRC32(LOWER(`Name`))),
	CONSTRAINT `Menu_Price_isPositive` CHECK (`Price` >= 0)
);

CREATE TABLE IF NOT EXISTS MenuItemIngredients (
	`ItemID` INTEGER NOT NULL,
	`IngredientID` INTEGER NOT NULL,
	PRIMARY KEY (`ItemID`, `IngredientID`),

	CONSTRAINT `fk_MenuItemIngredients_itemID` FOREIGN KEY(`ItemID`) REFERENCES `Menu`(`ID`),
	CONSTRAINT `fk_MenuItemIngredients_ingredientID` FOREIGN KEY(`IngredientID`) REFERENCES `FoodIngredients`(`ID`)
);

CREATE TABLE IF NOT EXISTS MenuItemTags (
	`ItemID` INTEGER NOT NULL,
	`TagID` INTEGER NOT NUll,
	PRIMARY KEY (`ItemID`, `TagID`),

	CONSTRAINT `fk_MenuItemTags_itemID` FOREIGN KEY(`ItemID`) REFERENCES `Menu`(`ID`),
	CONSTRAINT `fk_MenuItemTags_tagID` FOREIGN KEY(`TagID`) REFERENCES `FoodTags`(`ID`)
);

CREATE TABLE IF NOT EXISTS Users (
	`ID` INTEGER AUTO_INCREMENT PRIMARY KEY,
	`NameFirst` VARCHAR(100) NOT NULL,
	`NameLast` VARCHAR(100) NOT NULL,
	`EMail` VARCHAR(100) NOT NULL,
	`Password` CHAR(100) NOT NULL,
	`Type` INTEGER NOT NULL,

	CONSTRAINT `fk_userType` FOREIGN KEY(`Type`) REFERENCES `UserType`(`ID`),
	CONSTRAINT `Users_EmailUnique` UNIQUE (EMail)
);

CREATE TABLE IF NOT EXISTS Reservations (
	`UserID` INTEGER NOT NULL,
	`NumGuests` TINYINT UNSIGNED NOT NULL,
	`DateTime` DATETIME NOT NULL,
	`Event` VARCHAR(50),

	PRIMARY KEY(`UserID`, `DateTime`),

	CONSTRAINT `fk_Reservations_userID` FOREIGN KEY(`UserID`) REFERENCES `Users`(`ID`)
);

CREATE TABLE IF NOT EXISTS `Order` (
	`ID` INTEGER AUTO_INCREMENT PRIMARY KEY,
	`UserID` INTEGER NOT NULL,
	`Posted` BOOL NOT NULL,

	CONSTRAINT `fk_Order_UserID` FOREIGN KEY(`UserID`) REFERENCES `Users`(`ID`)
);

CREATE TABLE IF NOT EXISTS `OrderEntry` (
	`ItemID` INTEGER NOT NULL,
	`Count` INTEGER NOT NULL,
	`OrderID` INTEGER NOT NULL,
	PRIMARY KEY (`ItemID`, `Count`, `OrderID`),

	CONSTRAINT `fk_OrderEntry_ItemID` FOREIGN KEY(`ItemID`) REFERENCES `Menu`(`ID`),
	CONSTRAINT `fk_OrderEntry_OrderID` FOREIGN KEY(`OrderID`) REFERENCES `Order`(`ID`)
);

-- Session table
CREATE TABLE IF NOT EXISTS `Sessions` (
	`Data` mediumtext COLLATE utf8mb4_bin,
	`Expires` INT(11) UNSIGNED NOT NULL,
	`SessionID` VARCHAR(128) COLLATE utf8mb4_bin NOT NULL PRIMARY KEY,
);
