USE ResterauntMGMT;

INSERT INTO FoodIngredients(`Name`) VALUES
	('garlic'),
	('butter'),
	('bread'),
	('cheddar'),
	('water'),
	('orange'),
	('milk'),
	('flour'),
	('sugar'),
	('egg'),
	('chocolate'),
	('milk')
;

INSERT INTO FoodTags(`Name`) VALUES
	('simple'),
	('chewey'),
	('crunchy'),
	('starter'),
	('drink'),
	('dessert'),
	('sweet'),
	('savoury'),

	-- These relate to ingredients, but there are no implied ingredients/tags
	-- So these will be put under tags
	('lactose'),
	('gluten')
;

INSERT INTO Menu(`Name`, `Price`) VALUES
	('garlic bread', 1.99),
	('cheesy garlic bread', 2.99),
	('water', 0.00),
	('orange juice', 0.99),
	('milk', 0.99),
	('chocolate cake', 5.99)
;

INSERT INTO MenuItemIngredients(`ItemID`, `IngredientID`) VALUES
	(1, 1), (1, 2), (1, 3),
	(2, 1), (2, 2), (2, 3), (2, 4),
	(3, 5),
	(4, 5), (4, 6),
	(5, 7),
	(6, 7), (6, 8), (6, 9), (6, 10), (6, 11), (6, 12)
;

INSERT INTO MenuItemTags(`ItemID`, `TagID`) VALUES
	(1, 1), (1, 2), (1, 3), (1, 4), (1, 10),
	(2, 2), (2, 3), (2, 4), (2, 10),
	(3, 1), (3, 5),
	(4, 1), (4, 5),
	(5, 1), (5, 5), (5, 9),
	(6, 6), (6, 7)
;
