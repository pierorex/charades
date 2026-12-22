const list = (s) => s.split(',').map((w) => w.trim()).filter(Boolean)

export const CATEGORIES = [
  { id: 'movies', name: 'Movies & TV', words: list(`
    Titanic, Jaws, Frozen, The Lion King, Star Wars, Jurassic Park, Harry Potter, The Matrix, Finding Nemo, Toy Story,
    Home Alone, Rocky, Ghostbusters, King Kong, Spider-Man, Batman, Iron Man, The Godfather, Forrest Gump, Pirates of the Caribbean,
    Shrek, Up, Ratatouille, Kung Fu Panda, The Karate Kid, Back to the Future, Indiana Jones, Mission Impossible, E.T., The Wizard of Oz,
    Mary Poppins, Beauty and the Beast, The Little Mermaid, Aladdin, Cinderella, Top Gun, Dirty Dancing, Edward Scissorhands, The Hunger Games, Avatar,
    Squid Game, Game of Thrones, The Simpsons, SpongeBob SquarePants, Stranger Things, Breaking Bad, The Walking Dead, Sherlock Holmes`) },
  { id: 'animals', name: 'Animals', words: list(`
    Elephant, Penguin, Kangaroo, Giraffe, Crocodile, Gorilla, Flamingo, Octopus, Crab, Snake,
    Rabbit, Chicken, Horse, Shark, Butterfly, Spider, Frog, Owl, Sloth, Peacock,
    T-Rex, Dolphin, Bat, Lobster, Turtle, Squirrel, Camel, Woodpecker, Skunk, Hedgehog,
    Ostrich, Jellyfish, Bull, Eagle, Mosquito, Snail, Bear, Seal, Cat, Dog,
    Caterpillar, Pig, Duck, Rhinoceros, Praying mantis, Scorpion, Hamster, Swan`) },
  { id: 'actions', name: 'Actions', words: list(`
    Brushing your teeth, Taking a selfie, Changing a diaper, Parallel parking, Walking a dog, Ironing a shirt, Threading a needle, Milking a cow, Building a snowman, Flying a kite,
    Putting on tight jeans, Peeling an onion, Washing a window, Mowing the lawn, Painting a wall, Rocking a baby to sleep, Sneaking out of the house, Walking on the moon, Being stuck in an elevator, Walking against the wind,
    Opening a stubborn jar, Stepping on a Lego, Swatting a fly, Looking for your keys, Missing the bus, Blowing up a balloon, Proposing marriage, Sneezing, Sleepwalking, Sunbathing,
    Riding a roller coaster, Packing a suitcase, Cracking an egg, Making a bed, Changing a light bulb, Wrapping a present, Stubbing your toe, Losing an argument, Falling asleep in class, Eating spaghetti,
    Shaving, Hitchhiking, Juggling, Directing traffic, Trying not to laugh, Walking a tightrope, Assembling furniture, Putting in contact lenses`) },
  { id: 'jobs', name: 'Jobs & people', words: list(`
    Firefighter, Dentist, Hairdresser, Waiter, Astronaut, Magician, Ballerina, Photographer, Surgeon, Farmer,
    Police officer, Pilot, Taxi driver, Conductor, DJ, Lifeguard, Mime, Clown, Barista, Plumber,
    Judge, Sculptor, Tattoo artist, Pizza maker, Flight attendant, Archaeologist, Beekeeper, Carpenter, Referee, Bodyguard,
    News anchor, Fashion model, Mechanic, Librarian, Fisherman, Personal trainer, Butcher, Window cleaner, Spy, Pickpocket,
    Pirate, Ninja, Cowboy, Zombie, Vampire, Santa Claus, Mermaid, Knight`) },
  { id: 'objects', name: 'Objects', words: list(`
    Umbrella, Toaster, Vacuum cleaner, Washing machine, Scissors, Chainsaw, Lawn mower, Hammock, Rocking chair, Typewriter,
    Telescope, Microscope, Candle, Mirror, Ladder, Backpack, Toothbrush, Hair dryer, Remote control, Alarm clock,
    Shopping cart, Yo-yo, Trampoline, Boomerang, Parachute, Fishing rod, Accordion, Violin, Drum kit, Bagpipes,
    Harp, Trombone, Electric guitar, Tent, Wheelbarrow, Fire extinguisher, Sunglasses, High heels, Bow tie, Blender,
    Stapler, Helicopter, Submarine, Unicycle, Escalator, Revolving door, Windshield wiper, Chopsticks`) },
  { id: 'food', name: 'Food & drink', words: list(`
    Pizza, Sushi, Hot dog, Popcorn, Ice cream cone, Corn on the cob, Watermelon, Banana, Coconut, Lemon,
    Taco, Burrito, Noodle soup, Pancakes, Fondue, Cotton candy, Lollipop, Bubble gum, Birthday cake, Fortune cookie,
    Pineapple, Chili pepper, Garlic, Fried egg, Toast, Sandwich, Hamburger, French fries, Ketchup, Milkshake,
    Champagne, Hot chocolate, Espresso, Bubble tea, Smoothie, Coconut water, Oysters, Artichoke, Pomegranate, Meatballs,
    Kebab, Marshmallow, Pretzel, Baguette, Cheese, Guacamole, Honey, Dumplings`) },
  { id: 'sports', name: 'Sports & games', words: list(`
    Basketball, Tennis, Golf, Bowling, Boxing, Surfing, Skiing, Archery, Fencing, Sumo wrestling,
    Weightlifting, Synchronized swimming, Figure skating, Ice hockey, Curling, Baseball, Volleyball, Table tennis, Horse racing, Rowing,
    Javelin throw, Pole vault, Hurdles, Limbo, Yoga, Karate, Rock climbing, Skateboarding, Scuba diving, Skydiving,
    Darts, Billiards, Chess, Poker, Twister, Jenga, Hide and seek, Tug of war, Hopscotch, Musical chairs,
    Dodgeball, Bungee jumping, Arm wrestling, Rugby, Hula hoop, Jump rope, Rock paper scissors, Blind man's bluff`) },
  { id: 'places', name: 'Places & events', words: list(`
    Airport, Beach, Dentist's office, Haunted house, Library, Casino, Zoo, Circus, Gym, Movie theater,
    Hospital, Desert, North Pole, Volcano, Jungle, Outer space, Swimming pool, Nightclub, Supermarket, Prison,
    Statue of Liberty, Eiffel Tower, Leaning Tower of Pisa, Great Wall of China, Egyptian pyramids, Niagara Falls, Stonehenge, Venice, Hollywood, Big Ben,
    Wedding, Funeral, Birthday party, Halloween, New Year's Eve, Valentine's Day, Graduation, Job interview, First date, Traffic jam,
    Earthquake, Thunderstorm, Blackout, Fire drill, Yard sale, Rock concert, Opera, Auction`) },
]
