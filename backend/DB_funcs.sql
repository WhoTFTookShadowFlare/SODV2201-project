-- This file is not intented to be run.
-- This is simply a temporary file for querys in JS

-- Get ingredients of an item
SELECT `FoodIngredients`.`Name` FROM `Menu`
	LEFT JOIN `MenuItemIngredients` ON `Menu`.`ID` = `MenuItemIngredients`.`ItemID`
	LEFT JOIN `FoodIngredients` ON `MenuItemIngredients`.`IngredientId` = `FoodIngredients`.`ID`
	WHERE `Menu`.`ID` = ?;

-- Get tags of an item
SELECT `FoodTags`.`Name` FROM `Menu`
	LEFT JOIN `MenuItemTags` ON `Menu`.`ID` = `MenuItemTags`.`ItemID`
	LEFT JOIN `FoodTags` ON `MenuItemTags`.`TagID` = `FoodTags`.`ID`
	WHERE `Menu`.`ID` = ?;

-- Register user
INSERT INTO `Users` (`NameFirst`, `NameLast`, `EMail`, `Password`, `Type`) VALUES
	(?, ?, ?, ?, 1)
;

-- TODO: impl these ones:
-- Delete user (requires auth)
DELETE FROM `Users`	WHERE `ID` = ?;

-- Get order history
SELECT `ID` FROM `Order` WHERE `UserID` = ?;

-- Get items from order
SELECT `OrderEntry`.`Count`, `Menu`.`Name` FROM `OrderEntry`
	LEFT JOIN `Menu` ON `OrderEntry`.`ItemID` = `Menu`.`ID`
	WHERE OrderID = ?;

-- Create Order (requires auth)
INSERT INTO `Order` (`UserID`) VALUES
	(?)
;

-- Add item to order (requires auth)
INSERT INTO `OrderEntry` (`OrderID`, `ItemID`, `Count`) VALUES
	(?, ?, ?)
;

-- Change amount of item (requires auth)
UPDATE `OrderEntry` SET `Count` = ? WHERE `OrderID` = ? AND `ItemID` = ?;

-- Remove item (requires auth)
DELETE FROM `OrderEntry` WHERE `OrderID` = ? AND `ItemID` = ?;
