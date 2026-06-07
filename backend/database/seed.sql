USE dmv_permit_test;

INSERT INTO categories (name, description) VALUES
('Road Signs', 'Identify common traffic signs and their meanings'),
('Traffic Laws', 'Rules of the road and right-of-way'),
('Safe Driving', 'Defensive driving and safety practices'),
('Parking & Turns', 'Parking rules, turning, and lane usage');

-- Admin user is created by scripts/setup-db.js with password: admin123

-- Road Signs (8 questions)
INSERT INTO questions (category_id, question_text, option_a, option_b, option_c, option_d, correct_option, explanation) VALUES
(1, 'What does a red octagonal sign mean?', 'Yield', 'Stop', 'No Entry', 'Slow Down', 'B', 'A red octagon always means STOP. Come to a complete stop.'),
(1, 'A yellow diamond-shaped sign indicates:', 'A school zone', 'A warning or hazard ahead', 'A stop ahead', 'A speed limit', 'B', 'Yellow diamond signs warn drivers of conditions ahead.'),
(1, 'What does a green highway sign typically show?', 'Warnings', 'Regulatory info', 'Directions and distances', 'Construction zones', 'C', 'Green signs provide guidance like destinations and distances.'),
(1, 'An orange sign on the road means:', 'School zone', 'Construction or maintenance', 'Hospital ahead', 'Railroad crossing', 'B', 'Orange signs indicate construction or maintenance work zones.'),
(1, 'A sign with a white background and black text is usually:', 'A warning sign', 'A regulatory sign', 'A guide sign', 'A recreational sign', 'B', 'White signs with black text convey laws and regulations.'),
(1, 'What does a flashing red light mean?', 'Proceed with caution', 'Same as a stop sign', 'Yield to traffic', 'Speed up', 'B', 'Treat a flashing red light like a stop sign.'),
(1, 'A blue sign with white lettering usually indicates:', 'Motorist services', 'Warnings', 'Prohibitions', 'School zones', 'A', 'Blue signs point to services like gas, food, and hospitals.'),
(1, 'What shape is a yield sign?', 'Octagon', 'Rectangle', 'Triangle pointing down', 'Circle', 'C', 'Yield signs are inverted triangles (point down).');

-- Traffic Laws (8 questions)
INSERT INTO questions (category_id, question_text, option_a, option_b, option_c, option_d, correct_option, explanation) VALUES
(2, 'When two vehicles arrive at a 4-way stop at the same time, who goes first?', 'The vehicle on the left', 'The vehicle on the right', 'The larger vehicle', 'Whoever honks first', 'B', 'The driver on the right has the right-of-way.'),
(2, 'What is the speed limit in most residential areas (unless posted otherwise)?', '15 mph', '25 mph', '35 mph', '45 mph', 'B', 'Residential areas commonly have a 25 mph limit.'),
(2, 'You must use your turn signal at least how many feet before turning?', '50 feet', '100 feet', '200 feet', '500 feet', 'B', 'Signal at least 100 feet before your turn in most states.'),
(2, 'When must you dim your high beams?', 'Only on highways', 'Within 500 feet of oncoming traffic', 'Never', 'Only in rain', 'B', 'Dim high beams within 500 feet of oncoming vehicles.'),
(2, 'It is illegal to pass another vehicle:', 'On a two-lane road', 'Within 100 feet of an intersection', 'On the right on a multi-lane highway', 'When the car ahead is going slow', 'B', 'Passing near intersections is dangerous and illegal.'),
(2, 'A solid yellow line on your side means:', 'You may pass', 'You may not pass', 'Passing is allowed for trucks only', 'The lane is ending', 'B', 'A solid yellow line on your side prohibits passing.'),
(2, 'When a school bus has flashing red lights and stop arm extended, you must:', 'Slow down and pass carefully', 'Stop unless on the opposite side of a divided highway', 'Honk and proceed', 'Only stop if children are visible', 'B', 'You must stop for a school bus with red lights flashing.'),
(2, 'The legal BAC limit for drivers 21 and over is typically:', '0.02%', '0.05%', '0.08%', '0.10%', 'C', '0.08% BAC is the legal limit for adults in most states.');

-- Safe Driving (7 questions)
INSERT INTO questions (category_id, question_text, option_a, option_b, option_c, option_d, correct_option, explanation) VALUES
(3, 'The recommended following distance in good conditions is:', '1 second', '2 seconds', '3-4 seconds', '10 seconds', 'C', 'Use the 3-4 second rule for safe following distance.'),
(3, 'When driving in fog, you should use:', 'High beam headlights', 'Low beam headlights', 'Parking lights only', 'No lights', 'B', 'Low beams reduce glare in fog; high beams reflect back.'),
(3, 'If your vehicle starts to hydroplane, you should:', 'Brake hard immediately', 'Steer sharply to the shoulder', 'Ease off the gas and steer straight', 'Accelerate to regain traction', 'C', 'Ease off the accelerator and keep the wheel steady.'),
(3, 'Before changing lanes, you should:', 'Check mirrors only', 'Check mirrors and blind spots', 'Signal after moving', 'Speed up quickly', 'B', 'Always check mirrors and blind spots before changing lanes.'),
(3, 'Wearing a seat belt reduces the risk of fatal injury by about:', '10%', '25%', '45%', '75%', 'C', 'Seat belts significantly reduce injury risk in crashes.'),
(3, 'Drowsy driving is dangerous because it:', 'Only affects long trips', 'Can be as impairing as drunk driving', 'Only happens at night', 'Is not a real problem', 'B', 'Fatigue impairs reaction time similar to alcohol.'),
(3, 'In a skid, you should:', 'Slam the brakes', 'Turn the wheel in the direction you want to go', 'Close your eyes briefly', 'Accelerate out of it', 'B', 'Steer gently in the direction you want the front of the car to go.');

-- Parking & Turns (7 questions)
INSERT INTO questions (category_id, question_text, option_a, option_b, option_c, option_d, correct_option, explanation) VALUES
(4, 'When parallel parking, your wheels should be within how many inches of the curb?', '6 inches', '12 inches', '18 inches', '24 inches', 'B', 'Park within 12 inches of the curb in most jurisdictions.'),
(4, 'You may not park within how many feet of a fire hydrant?', '5 feet', '10 feet', '15 feet', '20 feet', 'C', 'Keep at least 15 feet away from fire hydrants.'),
(4, 'When making a right turn on red, you must:', 'Slow down only', 'Come to a complete stop first', 'Honk before turning', 'Not stop if the road is clear', 'B', 'Stop completely before turning right on red (where allowed).'),
(4, 'A U-turn is prohibited:', 'At an intersection with good visibility', 'On a curve or near a hill crest', 'In a parking lot', 'On a one-way street', 'B', 'U-turns are dangerous where visibility is limited.'),
(4, 'When backing up, you should:', 'Rely only on mirrors', 'Turn around and look through the rear window', 'Back up quickly', 'Use only the backup camera', 'B', 'Physically turn and look when backing up for best visibility.'),
(4, 'Parking on a hill facing uphill with a curb, turn wheels:', 'Toward the curb', 'Away from the curb', 'Straight ahead', 'It does not matter', 'B', 'Turn wheels away from curb so the car rolls into the curb if it moves.'),
(4, 'A center left-turn lane is used for:', 'Passing slow traffic', 'Making left turns from either direction', 'Parking', 'Emergency stops only', 'B', 'Center lanes are shared for left turns from both directions.');
