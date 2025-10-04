// Gilmore Girls: Apple Pie Adventure - RPG with Interactive Dialogue Choices
// Restored to original working structure with enhanced dialogue system

// Autumn Color Palette
const COLORS = {
  // Rich Autumn Colors
  AUTUMN_GOLD: '#D4A574',
  AUTUMN_ORANGE: '#CC7722', 
  AUTUMN_RED: '#A0522D',
  AUTUMN_DEEP_RED: '#8B4513',
  AUTUMN_BROWN: '#654321',
  
  // Grass and Nature
  GRASS_GREEN: '#4A7C42',
  DARK_GREEN: '#2D4A2B',
  FOREST_GREEN: '#556B2F',
  
  // Building Colors
  CREAM: '#F5E6D3',
  WARM_WHITE: '#FFF8DC',
  DARK_BROWN: '#3E2723',
  STONE_GRAY: '#8B7355',
  
  // UI Colors
  UI_DARK: '#1A1A1A',
  UI_BORDER: '#654321'
};

// Game constants - ORIGINAL WORKING SIZE
const TILE_SIZE = 32;
const MAP_WIDTH = 25;
const MAP_HEIGHT = 18;
const CANVAS_WIDTH = MAP_WIDTH * TILE_SIZE;
const CANVAS_HEIGHT = MAP_HEIGHT * TILE_SIZE;

// Sprite system
let sprites = {};

// Game state
let gameState = {
  started: false,
  inDialogue: false,
  showInventory: false,
  currentDialogue: null,
  dialogueIndex: 0,
  gameWon: false,
  // Interactive dialogue choice system
  showingChoices: false,
  selectedChoiceIndex: 0,
  currentChoices: null
};

// Player
let player = {
  x: 12,
  y: 14,
  direction: 'down',
  moving: false,
  animFrame: 0
};

// Inventory
let inventory = {
  apples: false,
  flour: false,
  cider: false
};

// Input handling
let keys = {
  ArrowUp: false,
  ArrowDown: false,
  ArrowLeft: false,
  ArrowRight: false,
  Space: false
};

let lastMoveTime = 0;
const MOVE_DELAY = 200;

// NPCs - Enhanced with dialogue choices
const npcs = [
  {
    x: 12, y: 11, // Lorelai at path intersection
    character: 'lorelai',
    name: 'Lorelai',
    itemType: null,
    dialogues: {
      initial: "Rory! Perfect timing! I need you to gather ingredients for our legendary apple pie. We need apples, flour, and cider. Can you help me?",
      reminder: "Let's see... we still need: {missing_items}. The festival won't wait!",
      giving: "Oh perfect! You got the {item}! {response}",
      complete: "You did it, kiddo! With all these ingredients, this pie is going to be absolutely amazing! The Stars Hollow Autumn Festival better be ready for this masterpiece!"
    },
    responses: {
      apples: "These apples look perfect! Jackson always knows how to pick the best ones.",
      flour: "Taylor's flour - you know it's going to be regulation-compliant AND delicious!",
      cider: "Luke's special cider! I can't believe he actually helped with a dessert project."
    },
    // Interactive dialogue choices for Lorelai
    choices: {
      initial: [
        {
          text: "Mom, I'll help with the pie!",
          response: "That's my girl! You know how important this festival is to me. Plus, Kirk already challenged my pie-making skills at the last town meeting!"
        },
        {
          text: "Do we really need ALL these ingredients?",
          response: "Rory! This isn't just any pie - this is THE pie that will show everyone in Stars Hollow what Gilmore women are capable of. Every ingredient matters!"
        },
        {
          text: "What if we order from Weston's instead?",
          response: "RORY! We do NOT order pie from Weston's Bakery when we're perfectly capable of making our own. That would be like... like admitting defeat to Taylor!"
        }
      ],
      reminder: [
        {
          text: "I'm on it, Mom!",
          response: "I know you are, kiddo. You're the most reliable Gilmore I know - and that includes myself and Grandma!"
        },
        {
          text: "This is taking forever...",
          response: "Rome wasn't built in a day, and neither was the perfect apple pie. Besides, think of it as a fun adventure through Stars Hollow!"
        },
        {
          text: "Can't we just wing it?",
          response: "Wing it? WING IT?! This is serious business, Rory. We're talking about town pride here!"
        }
      ]
    }
  },
  {
    x: 6, y: 11, // Taylor outside Doose's Market
    character: 'taylor',
    name: 'Taylor Doose',
    itemType: 'flour',
    dialogues: [
      "Rory Gilmore! Just the person I wanted to see. I've been reviewing the official Stars Hollow Autumn Festival Pie Guidelines...",
      "I have the finest organic flour for your mother's entry. Here you go - make sure that pie follows regulation size requirements!",
      "That flour meets all Stars Hollow baking standards. Your pie will be regulation-compliant AND delicious!"
    ],
    choices: [
      {
        text: "I'll make sure it follows all regulations!",
        response: "Excellent! Here's the premium organic flour. I've measured it precisely according to Town Ordinance 247-B!",
        givesItem: true
      },
      {
        text: "Thanks Taylor, you're always so helpful!",
        response: "Well, of course! As town selectman, it's my duty to ensure all festival entries meet proper standards. Here you go!",
        givesItem: true
      },
      {
        text: "Do we really need all these rules for a pie?",
        response: "RULES?! These aren't just rules, they're VITAL REGULATIONS! Until you show proper respect for town ordinances, no flour for you!",
        givesItem: false
      }
    ]
  },
  {
    x: 18, y: 9, // Luke outside diner
    character: 'luke',
    name: 'Luke',
    itemType: 'cider',
    dialogues: [
      "Let me guess - Lorelai sent you for apple cider? *sighs* She's been talking about this pie for weeks.",
      "Fine, here's my special batch - made with real Stars Hollow apples and a secret ingredient: a tiny bit of maple syrup. Don't tell anyone I helped with a dessert.",
      "Tell your mom that cider better make the best pie in Connecticut, or I'm never making it again. *secretly smiles*"
    ],
    choices: [
      {
        text: "Please Luke, it's for the festival!",
        response: "Alright, alright... Here's my special batch. Just don't tell anyone I helped with dessert. My reputation as a grump is at stake.",
        givesItem: true
      },
      {
        text: "Mom says you make the best cider!",
        response: "She said that? *tries to hide a smile* Well... I guess I can spare some. Here, take this - it's got real maple syrup in it.",
        givesItem: true
      },
      {
        text: "Why can't you just give me regular cider?",
        response: "Regular cider?! I don't DO regular anything! If you don't want my special recipe, go buy some store-bought garbage yourself!",
        givesItem: false
      }
    ]
  },
  {
    x: 16, y: 14, // Jackson near orchard
    character: 'jackson',
    name: 'Jackson',
    itemType: 'apples',
    dialogues: [
      "Hey there, Rory! Looking for apples for Lorelai's famous pie?",
      "You know, Sookie always says the secret is in using the freshest Honeycrisp apples. Here, take these - they're perfect for baking!",
      "Those apples will make the most amazing pie! Sookie would be proud. Tell your mom Jackson says hi!"
    ]
  },
  {
    x: Math.floor(Math.random() * 23) + 1, y: Math.floor(Math.random() * 16) + 1, // Kirk - random position
    character: 'kirk',
    name: 'Kirk',
    itemType: null,
    currentJobIndex: Math.floor(Math.random() * 5), 
    dialogues: [
      // Job 1: Dog Walker
      [
        "Oh, Rory! Perfect timing. I'm starting my new dog walking business - 'Kirk's Canine Companions.'",
        "I've already got three clients lined up, including Mrs. Kim's... well, she doesn't have a dog, but I'm working on that.",
        "The key is establishing pack dominance. I've been practicing my alpha bark all morning. WOOF!"
      ],
      // Job 2: Life Coach
      [
        "Rory! I've discovered my true calling - life coaching! I'm calling it 'Kirk's Path to Enlightenment.'",
        "I've already helped Taylor organize his sock drawer by color AND thread count. The man was a mess.",
        "My first piece of advice for you: always keep your dreams in alphabetical order. Makes them easier to find."
      ],
      // Job 3: Street Performer
      [
        "Hey there, Rory! I'm now a professional street performer. Kirk the Magnificent, they'll call me!",
        "I've mastered the art of invisible rope climbing. Watch this... *pretends to climb*",
        "The key to street performing is confidence and a good hat for collecting tips. I borrowed this one from my mother."
      ],
      // Job 4: Food Critic
      [
        "Rory! I'm Stars Hollow's new food critic. 'Kirk's Culinary Corner' will be in the Stars Hollow Gazette.",
        "I've already reviewed Luke's coffee - too caffeinated. Doose's bananas - too yellow. Very thorough analysis.",
        "My palate is incredibly sophisticated. I can detect hints of... food... in most dishes."
      ],
      // Job 5: Personal Trainer
      [
        "Rory! Welcome to Kirk's Fitness Revolution! I'm now a certified personal trainer!",
        "Well, self-certified, but that's even better because I know exactly what I'm capable of teaching.",
        "My signature move is the 'Kirk Lunge' - it's like a regular lunge, but with more existential questioning."
      ]
    ]
  },
  {
    x: 10, y: 7, // Miss Patty near dance studio
    character: 'patty',
    name: 'Miss Patty',
    itemType: null,
    dialogues: [
      "Oh, Rory darling! Come in, come in! I was just telling the girls about my days with Baryshnikov...",
      "You know, sugar, dance is the language of the soul. That's what I told little Davey Belleville during his tap lesson.",
      "Your posture could use some work, hon. Stand tall! Channel your inner swan! Grace, grace, GRACE!"
    ],
    choices: [
      {
        text: "Tell me about your dance career!",
        response: "Oh honey, where do I begin? I danced with all the greats - well, near them anyway. There was that magical summer in '73..."
      },
      {
        text: "Any gossip from dance class?",
        response: "Well, I shouldn't say... but did you hear about Mrs. Kim trying to waltz? Apparently, it's 'too suggestive' for Lane to learn!"
      },
      {
        text: "How's the studio doing?",
        response: "Wonderful, sugar! Though I do miss having a piano player. Taylor refuses to learn, says it's 'frivolous.' That man needs to loosen up!"
      }
    ]
  },
  {
    x: 20, y: 13, // Sookie near the Inn
    character: 'sookie',
    name: 'Sookie',
    itemType: null,
    dialogues: [
      "Rory! Oh my gosh, perfect timing! I'm testing a new recipe - lavender honey risotto with candied violets!",
      "Jackson told me about your mom's pie! I have some secret ingredients that could make it absolutely divine!",
      "You know what? Take this special vanilla extract - it's from Madagascar! Don't tell anyone, it's my secret weapon!"
    ],
    choices: [
      {
        text: "What's cooking today?",
        response: "Oh, where do I start?! I'm making my famous chocolate soufflé, but with a twist - cardamom and orange zest! It's going to be AMAZING!"
      },
      {
        text: "Any cooking tips for Mom?",
        response: "Tell Lorelai the secret to perfect pie crust is ice water and confidence! And maybe a little prayer to the baking gods."
      },
      {
        text: "How are things with Jackson?",
        response: "He's growing the most beautiful vegetables! Did you see his heirloom tomatoes? I'm planning seventeen different tomato dishes for tomorrow!"
      }
    ]
  }
];

// Map data
let gameMap = [];

function preload() {
  // Load character PNG sprites - mapping filenames to character names
  sprites.luke = loadImage('Luke.png');
  sprites.kirk = loadImage('Kirk.png');
  sprites.lorelai = loadImage('Lorelei.png'); // Note: filename is "Lorelei" 
  sprites.rory = loadImage('Rory.png');
  sprites.taylor = loadImage('Tyalor.png'); // Note: filename has typo "Tyalor"
  
  console.log('🎨 Loading character sprites from PNG files...');
}

function setup() {
  let canvas = createCanvas(CANVAS_WIDTH, CANVAS_HEIGHT);
  canvas.parent('game-container');
  
  // Initialize map
  initializeMap();
  
  // Set up input handlers
  setTimeout(() => {
    setupInputHandlers();
  }, 100);
  
  console.log('🍂 Gilmore Girls RPG Adventure restored and ready! 🥧');
}

function draw() {
  if (!gameState.started) return;
  
  background(COLORS.GRASS_GREEN);
  
  // Draw game world - ORIGINAL SIMPLE APPROACH
  drawMap();
  drawNPCs();
  drawPlayer();
  
  // Handle movement
  if (!gameState.inDialogue) {
    handleMovement();
  }
  
  // Update animations
  if (frameCount % 30 === 0) {
    player.animFrame = (player.animFrame + 1) % 2;
  }
}

function handleMovement() {
  let currentTime = Date.now();
  
  if (currentTime - lastMoveTime < MOVE_DELAY) {
    return;
  }
  
  let newX = player.x;
  let newY = player.y;
  let newDirection = player.direction;
  let moved = false;
  
  if (keys.ArrowUp) {
    newY--;
    newDirection = 'up';
    moved = true;
  } else if (keys.ArrowDown) {
    newY++;
    newDirection = 'down';
    moved = true;
  } else if (keys.ArrowLeft) {
    newX--;
    newDirection = 'left';
    moved = true;
  } else if (keys.ArrowRight) {
    newX++;
    newDirection = 'right';
    moved = true;
  }
  
  if (moved) {
    player.direction = newDirection;
    
    if (canMoveTo(newX, newY)) {
      player.x = newX;
      player.y = newY;
      player.moving = true;
      lastMoveTime = currentTime;
      
      setTimeout(() => {
        player.moving = false;
      }, 150);
    } else {
      lastMoveTime = currentTime;
    }
  }
}

function initializeMap() {
  // Simple, efficient map creation
  gameMap = [];
  
  for (let y = 0; y < MAP_HEIGHT; y++) {
    gameMap[y] = [];
    for (let x = 0; x < MAP_WIDTH; x++) {
      gameMap[y][x] = 0; // Default grass
    }
  }
  
  // Add paths - cross pattern
  for (let x = 0; x < MAP_WIDTH; x++) {
    gameMap[10][x] = 1; // Horizontal path
  }
  for (let y = 0; y < MAP_HEIGHT; y++) {
    gameMap[y][12] = 1; // Vertical path
  }
  
  // Add buildings
  // Doose's Market
  for (let y = 6; y <= 9; y++) {
    for (let x = 4; x <= 8; x++) {
      gameMap[y][x] = 2;
    }
  }
  
  // Luke's Diner
  for (let y = 4; y <= 7; y++) {
    for (let x = 16; x <= 20; x++) {
      gameMap[y][x] = 2;
    }
  }
  
  // Add some trees for decoration
  let treePositions = [
    [2, 3], [22, 2], [1, 15], [23, 16],
    [8, 14], [15, 15], [3, 11], [21, 9]
  ];
  
  treePositions.forEach(pos => {
    if (pos[1] < MAP_HEIGHT && pos[0] < MAP_WIDTH) {
      gameMap[pos[1]][pos[0]] = 3;
    }
  });
}

function drawMap() {
  for (let y = 0; y < MAP_HEIGHT; y++) {
    for (let x = 0; x < MAP_WIDTH; x++) {
      let tileX = x * TILE_SIZE;
      let tileY = y * TILE_SIZE;
      
      switch (gameMap[y][x]) {
        case 0: // Grass
          drawGrassTile(tileX, tileY);
          break;
        case 1: // Path
          drawPathTile(tileX, tileY);
          break;
        case 2: // Building
          drawBuildingTile(tileX, tileY);
          break;
        case 3: // Tree
          drawTreeTile(tileX, tileY);
          break;
      }
    }
  }
}

function drawGrassTile(x, y) {
  fill(COLORS.GRASS_GREEN);
  rect(x, y, TILE_SIZE, TILE_SIZE);
  
  // Add simple texture
  fill(COLORS.DARK_GREEN);
  let patternX = (x / TILE_SIZE) % 4;
  let patternY = (y / TILE_SIZE) % 4;
  
  if (patternX === 1 && patternY === 1) {
    rect(x + 8, y + 8, 2, 2);
  }
  if (patternX === 3 && patternY === 2) {
    rect(x + 20, y + 12, 2, 2);
  }
}

function drawPathTile(x, y) {
  fill(COLORS.AUTUMN_GOLD);
  rect(x, y, TILE_SIZE, TILE_SIZE);
  
  // Add stones
  fill(COLORS.STONE_GRAY);
  rect(x + 4, y + 4, 4, 4);
  rect(x + 20, y + 12, 4, 4);
  rect(x + 12, y + 20, 4, 4);
}

function drawBuildingTile(x, y) {
  // Determine building type based on position
  let mapX = x / TILE_SIZE;
  let mapY = y / TILE_SIZE;
  
  if (mapX >= 4 && mapX <= 8 && mapY >= 6 && mapY <= 9) {
    drawDooseMarket(x, y, mapX - 4, mapY - 6);
  } else if (mapX >= 16 && mapX <= 20 && mapY >= 4 && mapY <= 7) {
    drawLukesDiner(x, y, mapX - 16, mapY - 4);
  } else {
    // Generic building for other areas
    fill(COLORS.CREAM);
    rect(x, y, TILE_SIZE, TILE_SIZE);
    
    // Add window
    fill(COLORS.DARK_GREEN);
    rect(x + 6, y + 8, 20, 16);
    
    // Window frame
    fill(COLORS.AUTUMN_BROWN);
    rect(x + 4, y + 6, 24, 2);
    rect(x + 4, y + 24, 24, 2);
    rect(x + 4, y + 6, 2, 20);
    rect(x + 26, y + 6, 2, 20);
  }
}

function drawDooseMarket(x, y, relX, relY) {
  // Doose's Market - Detailed grocery store
  if (relY === 0) { // Roof
    fill(COLORS.AUTUMN_DEEP_RED);
    rect(x, y, TILE_SIZE, TILE_SIZE);
    
    // Roof tiles
    fill(COLORS.DARK_BROWN);
    for (let i = 0; i < 4; i++) {
      rect(x + i * 8, y + 8, 8, 2);
    }
  } else if (relY === 3) { // Ground/entrance
    fill(COLORS.CREAM);
    rect(x, y, TILE_SIZE, TILE_SIZE);
    
    if (relX === 2) { // Door
      fill(COLORS.AUTUMN_BROWN);
      rect(x + 8, y + 8, 16, 24);
      
      // Door handle
      fill(COLORS.AUTUMN_GOLD);
      rect(x + 20, y + 16, 2, 2);
      
      // "MARKET" sign
      fill(COLORS.DARK_BROWN);
      rect(x + 4, y + 2, 24, 6);
      fill(COLORS.WARM_WHITE);
      textAlign(CENTER);
      textSize(4);
      text("MARKET", x + 16, y + 6);
    }
  } else { // Walls
    fill(COLORS.CREAM);
    rect(x, y, TILE_SIZE, TILE_SIZE);
    
    // Windows
    if (relY === 1 && (relX === 1 || relX === 3)) {
      fill(COLORS.DARK_GREEN);
      rect(x + 6, y + 8, 20, 16);
      
      // Window frame
      fill(COLORS.AUTUMN_BROWN);
      rect(x + 4, y + 6, 24, 2);
      rect(x + 4, y + 24, 24, 2);
      rect(x + 4, y + 6, 2, 20);
      rect(x + 26, y + 6, 2, 20);
      rect(x + 14, y + 6, 4, 20);
    }
  }
}

function drawLukesDiner(x, y, relX, relY) {
  // Luke's Diner - Classic American diner
  if (relY === 0) { // Roof
    fill(COLORS.AUTUMN_DEEP_RED);
    rect(x, y, TILE_SIZE, TILE_SIZE);
    
    // Diner roof styling
    fill(COLORS.WARM_WHITE);
    rect(x, y + 24, TILE_SIZE, 8);
  } else if (relY === 3) { // Ground/entrance
    fill(COLORS.AUTUMN_ORANGE);
    rect(x, y, TILE_SIZE, TILE_SIZE);
    
    if (relX === 2) { // Door
      fill(COLORS.DARK_BROWN);
      rect(x + 6, y + 8, 20, 24);
      
      // Door handle
      fill(COLORS.AUTUMN_GOLD);
      rect(x + 22, y + 16, 2, 2);
      
      // "LUKE'S" sign
      fill(COLORS.AUTUMN_GOLD);
      rect(x + 2, y + 2, 28, 8);
      fill(COLORS.DARK_BROWN);
      textAlign(CENTER);
      textSize(5);
      text("LUKE'S", x + 16, y + 8);
    }
  } else { // Walls
    fill(COLORS.AUTUMN_ORANGE);
    rect(x, y, TILE_SIZE, TILE_SIZE);
    
    // Diner windows
    if (relY === 1 && relX !== 0 && relX !== 4) {
      fill(COLORS.WARM_WHITE);
      rect(x + 4, y + 12, 24, 16);
      
      // Window frames
      fill(COLORS.DARK_BROWN);
      rect(x + 2, y + 10, 28, 2);
      rect(x + 2, y + 28, 28, 2);
      rect(x + 2, y + 10, 2, 20);
      rect(x + 28, y + 10, 2, 20);
      
      // Coffee cup decoration
      if (relX === 2) {
        fill(COLORS.AUTUMN_BROWN);
        ellipse(x + 16, y + 20, 8, 6);
      }
    }
  }
}

function drawTreeTile(x, y) {
  drawGrassTile(x, y);
  
  // Tree trunk
  fill(COLORS.AUTUMN_BROWN);
  rect(x + 12, y + 20, 8, 12);
  
  // Leaves
  fill(COLORS.AUTUMN_RED);
  ellipse(x + 16, y + 16, 24, 24);
  
  fill(COLORS.AUTUMN_ORANGE);
  ellipse(x + 12, y + 12, 16, 16);
  
  fill(COLORS.AUTUMN_GOLD);
  ellipse(x + 20, y + 14, 14, 14);
}

function drawPlayer() {
  let px = player.x * TILE_SIZE + 16; // Center on tile
  let py = player.y * TILE_SIZE + 16; // Center on tile
  
  // Walking animation
  let animationOffset = 0;
  if (player.moving && player.animFrame === 1) {
    animationOffset = sin(frameCount * 0.5) * 1;
  }
  
  // Use Rory PNG sprite if available, otherwise fallback
  if (sprites.rory) {
    // Draw PNG sprite centered, white background treated as transparent
    image(sprites.rory, px - 16, py - 16 + animationOffset, 32, 32);
  } else {
    // Fallback to drawn sprite
    drawRoryFallback(px - 8, py - 12 + animationOffset);
  }
}

function drawRoryFallback(px, py) {
  // Fallback Rory sprite - simplified version of original
  fill(COLORS.AUTUMN_GOLD);
  rect(px - 6, py + 8, 12, 16);
  
  fill(COLORS.CREAM);
  ellipse(px, py, 12, 12);
  
  fill(COLORS.DARK_BROWN);
  ellipse(px, py - 2, 14, 10);
  
  fill(COLORS.DARK_BROWN);
  rect(px - 3, py - 1, 2, 1);
  rect(px + 1, py - 1, 2, 1);
  
  fill(COLORS.DARK_GREEN);
  rect(px - 4, py + 20, 3, 8);
  rect(px + 1, py + 20, 3, 8);
}

function drawNPCs() {
  npcs.forEach(npc => {
    let nx = npc.x * TILE_SIZE + 16; // Center on tile
    let ny = npc.y * TILE_SIZE + 16; // Center on tile
    
    // Draw NPC using PNG sprite if available, otherwise fallback
    if (npc.character === 'lorelai') {
      drawCharacterSprite(sprites.lorelai, nx, ny, 'lorelai');
    } else if (npc.character === 'taylor') {
      drawCharacterSprite(sprites.taylor, nx, ny, 'taylor');
    } else if (npc.character === 'luke') {
      drawCharacterSprite(sprites.luke, nx, ny, 'luke');
    } else if (npc.character === 'kirk') {
      drawCharacterSprite(sprites.kirk, nx, ny, 'kirk');
    } else if (npc.character === 'jackson') {
      // Jackson doesn't have PNG, use fallback
      drawJacksonSprite(nx - 8, ny - 12);
    } else if (npc.character === 'patty') {
      // Miss Patty doesn't have PNG, use fallback
      drawPattySprite(nx - 8, ny - 12);
    } else if (npc.character === 'sookie') {
      // Sookie doesn't have PNG, use fallback
      drawSookieSprite(nx - 8, ny - 12);
    }
  });
}

function drawCharacterSprite(spriteImage, x, y, character) {
  if (spriteImage) {
    // Draw PNG sprite centered, white background treated as transparent
    image(spriteImage, x - 16, y - 16, 32, 32);
  } else {
    // Fallback to drawn sprite
    switch(character) {
      case 'lorelai':
        drawLorelaiSprite(x - 8, y - 12);
        break;
      case 'taylor':
        drawTaylorSprite(x - 8, y - 12);
        break;
      case 'luke':
        drawLukeSprite(x - 8, y - 12);
        break;
      case 'kirk':
        drawKirkSprite(x - 8, y - 12);
        break;
    }
  }
}

function drawLorelaiSprite(x, y) {
  fill(COLORS.AUTUMN_ORANGE);
  rect(x - 6, y + 8, 12, 16);
  
  fill(COLORS.CREAM);
  ellipse(x, y, 12, 12);
  
  fill(COLORS.AUTUMN_BROWN);
  ellipse(x, y - 2, 14, 10);
  
  fill(COLORS.DARK_BROWN);
  rect(x - 3, y - 1, 2, 1);
  rect(x + 1, y - 1, 2, 1);
  
  fill(COLORS.DARK_GREEN);
  rect(x - 4, y + 20, 3, 8);
  rect(x + 1, y + 20, 3, 8);
  
  // Coffee cup
  fill(COLORS.DARK_BROWN);
  ellipse(x - 10, y + 12, 6, 8);
  fill(COLORS.WARM_WHITE);
  ellipse(x - 10, y + 10, 4, 4);
}

function drawTaylorSprite(x, y) {
  fill(COLORS.DARK_BROWN);
  rect(x - 6, y + 8, 12, 16);
  
  fill(COLORS.CREAM);
  ellipse(x, y, 12, 12);
  
  fill(COLORS.STONE_GRAY);
  ellipse(x, y - 1, 10, 8);
  
  fill(COLORS.WARM_WHITE);
  rect(x - 4, y + 8, 8, 6);
  
  fill(COLORS.AUTUMN_RED);
  rect(x - 1, y + 10, 2, 8);
}

function drawLukeSprite(x, y) {
  fill(COLORS.DARK_GREEN);
  rect(x - 6, y + 8, 12, 16);
  
  fill(COLORS.CREAM);
  ellipse(x, y, 12, 12);
  
  fill(COLORS.DARK_BROWN);
  ellipse(x, y - 1, 12, 8);
  
  fill(COLORS.AUTUMN_BROWN);
  rect(x - 8, y + 6, 16, 4);
}

function drawJacksonSprite(x, y) {
  fill(COLORS.FOREST_GREEN);
  rect(x - 6, y + 8, 12, 16);
  
  fill(COLORS.CREAM);
  ellipse(x, y, 12, 12);
  
  fill(COLORS.AUTUMN_BROWN);
  ellipse(x, y - 1, 10, 7);
  
  fill(COLORS.DARK_BROWN);
  rect(x - 8, y + 12, 16, 6);
}

function drawKirkSprite(x, y) {
  fill(COLORS.AUTUMN_ORANGE);
  rect(x - 6, y + 8, 12, 16);
  
  fill(COLORS.CREAM);
  ellipse(x, y, 12, 12);
  
  fill(COLORS.AUTUMN_BROWN);
  ellipse(x, y - 1, 12, 8);
  
  fill(COLORS.DARK_BROWN);
  rect(x - 4, y - 1, 2, 2);
  rect(x + 2, y - 1, 2, 2);
  
  fill(COLORS.STONE_GRAY);
  rect(x - 4, y + 20, 3, 8);
  rect(x + 1, y + 20, 3, 8);
  
  fill(COLORS.DARK_BROWN);
  ellipse(x + 10, y + 10, 4, 6);
}

function drawPattySprite(x, y) {
  fill(COLORS.AUTUMN_RED);
  rect(x - 6, y + 8, 12, 16);
  
  fill(COLORS.CREAM);
  ellipse(x, y, 12, 12);
  
  fill(COLORS.AUTUMN_GOLD);
  ellipse(x, y - 2, 14, 10);
  
  fill(COLORS.DARK_BROWN);
  rect(x - 3, y - 1, 2, 1);
  rect(x + 1, y - 1, 2, 1);
  
  fill(COLORS.AUTUMN_RED);
  rect(x - 8, y + 20, 16, 8);
  
  fill(COLORS.DARK_BROWN);
  rect(x - 6, y + 28, 4, 4);
  rect(x + 2, y + 28, 4, 4);
  
  fill(COLORS.AUTUMN_GOLD);
  ellipse(x - 6, y + 2, 2, 2);
  ellipse(x + 6, y + 2, 2, 2);
}

function drawSookieSprite(x, y) {
  fill(COLORS.WARM_WHITE);
  rect(x - 6, y + 8, 12, 16);
  
  fill(COLORS.CREAM);
  ellipse(x, y, 12, 12);
  
  fill(COLORS.AUTUMN_BROWN);
  ellipse(x, y - 1, 12, 8);
  
  fill(COLORS.DARK_BROWN);
  rect(x - 3, y - 1, 2, 1);
  rect(x + 1, y - 1, 2, 1);
  
  fill(COLORS.STONE_GRAY);
  rect(x - 4, y + 20, 3, 8);
  rect(x + 1, y + 20, 3, 8);
  
  // Chef hat
  fill(COLORS.WARM_WHITE);
  rect(x - 4, y - 8, 8, 6);
  rect(x - 2, y - 10, 4, 4);
  
  // Cooking utensil
  fill(COLORS.DARK_BROWN);
  rect(x + 8, y + 8, 2, 8);
  fill(COLORS.STONE_GRAY);
  ellipse(x + 9, y + 6, 4, 3);
}

function setupInputHandlers() {
  document.addEventListener('keydown', function(event) {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' ', 'i', 'I'].includes(event.key)) {
      event.preventDefault();
    }
    
    if (event.key === 'ArrowUp') keys.ArrowUp = true;
    if (event.key === 'ArrowDown') keys.ArrowDown = true;
    if (event.key === 'ArrowLeft') keys.ArrowLeft = true;
    if (event.key === 'ArrowRight') keys.ArrowRight = true;
    if (event.key === ' ') keys.Space = true;
    
    handleImmediateKeys(event);
  });
  
  document.addEventListener('keyup', function(event) {
    if (event.key === 'ArrowUp') keys.ArrowUp = false;
    if (event.key === 'ArrowDown') keys.ArrowDown = false;
    if (event.key === 'ArrowLeft') keys.ArrowLeft = false;
    if (event.key === 'ArrowRight') keys.ArrowRight = false;
    if (event.key === ' ') keys.Space = false;
  });
  
  let canvas = document.querySelector('canvas');
  if (canvas) {
    canvas.setAttribute('tabindex', '0');
    canvas.focus();
    
    canvas.addEventListener('click', function() {
      canvas.focus();
    });
  }
}

function handleImmediateKeys(event) {
  // Handle choice navigation
  if (gameState.showingChoices) {
    if (event.key === 'ArrowUp') {
      navigateChoices(-1);
      return;
    } else if (event.key === 'ArrowDown') {
      navigateChoices(1);
      return;
    } else if (event.key === ' ') {
      selectChoice();
      return;
    }
  }
  
  // Handle dialogue
  if (gameState.inDialogue && event.key === ' ') {
    advanceDialogue();
    return;
  }
  
  // Handle inventory
  if (event.key.toLowerCase() === 'i') {
    gameState.showInventory = !gameState.showInventory;
    document.getElementById('inventoryPanel').style.display = 
      gameState.showInventory ? 'block' : 'none';
    return;
  }
  
  // Handle interaction
  if (event.key === ' ' && !gameState.inDialogue) {
    handleInteraction();
    return;
  }
}

function canMoveTo(x, y) {
  if (x < 0 || x >= MAP_WIDTH || y < 0 || y >= MAP_HEIGHT) {
    return false;
  }
  
  if (gameMap[y][x] === 2 || gameMap[y][x] === 3) {
    return false;
  }
  
  for (let npc of npcs) {
    if (npc.x === x && npc.y === y) {
      return false;
    }
  }
  
  return true;
}

function handleInteraction() {
  let facingX = player.x;
  let facingY = player.y;
  
  switch (player.direction) {
    case 'up': facingY--; break;
    case 'down': facingY++; break;
    case 'left': facingX--; break;
    case 'right': facingX++; break;
  }
  
  // Check for NPC interaction
  for (let i = 0; i < npcs.length; i++) {
    let npc = npcs[i];
    if (npc.x === facingX && npc.y === facingY) {
      startDialogue(npc);
      return;
    }
  }
}

function startDialogue(npc) {
  gameState.inDialogue = true;
  gameState.currentDialogue = npc;
  gameState.dialogueIndex = 0;
  
  if (npc.character === 'lorelai') {
    handleLorelaiDialogue(npc);
  } else if (npc.character === 'kirk') {
    handleKirkDialogue(npc);
  } else if (npc.character === 'patty') {
    handlePattyDialogue(npc);
  } else if (npc.character === 'sookie') {
    handleSookieDialogue(npc);
  } else if (npc.choices) {
    // NPC with dialogue choices (Taylor, Luke)
    handleChoiceBasedNPC(npc);
  } else {
    // Regular NPC dialogue
    let hasItem = inventory[npc.itemType];
    let dialogueIndex = hasItem ? 2 : 0;
    
    showDialogue(npc.name, npc.dialogues[dialogueIndex]);
    gameState.dialogueIndex = dialogueIndex;
  }
}

function handleChoiceBasedNPC(npc) {
  // Check if already has the item
  if (inventory[npc.itemType]) {
    showDialogue(npc.name, npc.dialogues[2]); // Already collected dialogue
  } else {
    // Show first dialogue with choices
    showDialogueWithChoices(npc.name, npc.dialogues[0], npc.choices);
  }
}

function handleLorelaiDialogue(npc) {
  // Check if all ingredients are collected
  if (inventory.apples && inventory.flour && inventory.cider) {
    showDialogue(npc.name, npc.dialogues.complete);
    return;
  }
  
  // Check if player has any ingredients to give
  let hasAnyIngredient = inventory.apples || inventory.flour || inventory.cider;
  
  if (hasAnyIngredient) {
    // Show giving dialogue for the first collected ingredient
    let item, response;
    if (inventory.apples) {
      item = 'apples';
      response = npc.responses.apples;
    } else if (inventory.flour) {
      item = 'flour'; 
      response = npc.responses.flour;
    } else if (inventory.cider) {
      item = 'cider';
      response = npc.responses.cider;
    }
    
    let text = npc.dialogues.giving.replace('{item}', item).replace('{response}', response);
    showDialogue(npc.name, text);
  } else {
    // Show interactive dialogue choices for reminder
    let missingItems = [];
    if (!inventory.apples) missingItems.push('apples');
    if (!inventory.flour) missingItems.push('flour');
    if (!inventory.cider) missingItems.push('cider');
    
    let text = npc.dialogues.reminder.replace('{missing_items}', missingItems.join(', '));
    showDialogueWithChoices(npc.name, text, npc.choices.reminder);
  }
}

function handleKirkDialogue(npc) {
  let currentJob = npc.dialogues[npc.currentJobIndex];
  showDialogue(npc.name, currentJob[0]);
}

function handlePattyDialogue(npc) {
  showDialogueWithChoices(npc.name, npc.dialogues[0], npc.choices);
}

function handleSookieDialogue(npc) {
  showDialogueWithChoices(npc.name, npc.dialogues[0], npc.choices);
}

function showDialogueWithChoices(speaker, text, choices) {
  document.getElementById('dialogueSpeaker').textContent = speaker;
  document.getElementById('dialogueText').textContent = text;
  document.getElementById('dialogueBox').style.display = 'block';
  
  // Show choices
  gameState.showingChoices = true;
  gameState.selectedChoiceIndex = 0;
  gameState.currentChoices = choices;
  
  // Populate choice options
  const choicesContainer = document.getElementById('dialogueChoices');
  const continuePrompt = document.getElementById('continuePrompt');
  
  choicesContainer.style.display = 'block';
  continuePrompt.style.display = 'none';
  
  // Set up each choice option
  for (let i = 0; i < 3; i++) {
    const choiceElement = document.getElementById(`choice${i}`);
    const choiceText = choiceElement.querySelector('.choice-text');
    
    if (i < choices.length) {
      choiceElement.style.display = 'flex';
      choiceText.textContent = choices[i].text;
      choiceElement.classList.toggle('selected', i === 0);
    } else {
      choiceElement.style.display = 'none';
    }
  }
}

function navigateChoices(direction) {
  if (!gameState.showingChoices || !gameState.currentChoices) return;
  
  // Update selected choice index
  gameState.selectedChoiceIndex += direction;
  
  // Wrap around if needed
  if (gameState.selectedChoiceIndex < 0) {
    gameState.selectedChoiceIndex = gameState.currentChoices.length - 1;
  } else if (gameState.selectedChoiceIndex >= gameState.currentChoices.length) {
    gameState.selectedChoiceIndex = 0;
  }
  
  // Update visual selection
  for (let i = 0; i < 3; i++) {
    const choiceElement = document.getElementById(`choice${i}`);
    if (i < gameState.currentChoices.length) {
      choiceElement.classList.toggle('selected', i === gameState.selectedChoiceIndex);
    }
  }
}

function selectChoice() {
  if (!gameState.showingChoices || !gameState.currentChoices) return;
  
  const selectedChoice = gameState.currentChoices[gameState.selectedChoiceIndex];
  
  // Hide choices
  hideChoices();
  
  // Show character's response to the choice
  showDialogue(gameState.currentDialogue.name, selectedChoice.response);
  
  // Handle item giving for choice-based NPCs (Taylor, Luke)
  if (selectedChoice.givesItem !== undefined && gameState.currentDialogue.itemType) {
    if (selectedChoice.givesItem) {
      // Player chose correctly, give item after dialogue response
      setTimeout(() => {
        collectItem(gameState.currentDialogue.itemType);
        
        if (checkWinCondition()) {
          setTimeout(() => {
            showVictoryScreen();
          }, 2000);
        }
      }, 1500);
    }
    // If givesItem is false, player chose wrong option - no item given
  }
}

function hideChoices() {
  gameState.showingChoices = false;
  gameState.selectedChoiceIndex = 0;
  gameState.currentChoices = null;
  
  document.getElementById('dialogueChoices').style.display = 'none';
  document.getElementById('continuePrompt').style.display = 'block';
}

function showDialogue(speaker, text) {
  document.getElementById('dialogueSpeaker').textContent = speaker;
  document.getElementById('dialogueText').textContent = text;
  document.getElementById('dialogueBox').style.display = 'block';
}

function advanceDialogue() {
  let npc = gameState.currentDialogue;
  
  if (npc.itemType && !inventory[npc.itemType] && gameState.dialogueIndex === 0) {
    gameState.dialogueIndex = 1;
    showDialogue(npc.name, npc.dialogues[1]);
    
    // Collect item after a delay
    setTimeout(() => {
      collectItem(npc.itemType);
      
      if (checkWinCondition()) {
        setTimeout(() => {
          showVictoryScreen();
        }, 2000);
      }
    }, 1500);
  } else {
    endDialogue();
  }
}

function collectItem(itemType) {
  inventory[itemType] = true;
  updateInventoryUI();
  showCollectionEffect(itemType);
}

function updateInventoryUI() {
  document.getElementById('applesStatus').textContent = inventory.apples ? 'Collected' : 'Missing';
  document.getElementById('applesStatus').className = inventory.apples ? 'item-status collected' : 'item-status missing';
  
  document.getElementById('flourStatus').textContent = inventory.flour ? 'Collected' : 'Missing';
  document.getElementById('flourStatus').className = inventory.flour ? 'item-status collected' : 'item-status missing';
  
  document.getElementById('ciderStatus').textContent = inventory.cider ? 'Collected' : 'Missing';
  document.getElementById('ciderStatus').className = inventory.cider ? 'item-status collected' : 'item-status missing';
  
  // Update progress bar
  updateProgressBar();
}

function updateProgressBar() {
  // Update individual progress items
  const progressApples = document.getElementById('progressApples');
  const progressFlour = document.getElementById('progressFlour');
  const progressCider = document.getElementById('progressCider');
  
  if (progressApples) {
    const status = progressApples.querySelector('.progress-status');
    if (inventory.apples) {
      status.textContent = '✅';
      status.style.color = '#4A7C42';
    } else {
      status.textContent = '❌';
      status.style.color = '#A0522D';
    }
  }
  
  if (progressFlour) {
    const status = progressFlour.querySelector('.progress-status');
    if (inventory.flour) {
      status.textContent = '✅';
      status.style.color = '#4A7C42';
    } else {
      status.textContent = '❌';
      status.style.color = '#A0522D';
    }
  }
  
  if (progressCider) {
    const status = progressCider.querySelector('.progress-status');
    if (inventory.cider) {
      status.textContent = '✅';
      status.style.color = '#4A7C42';
    } else {
      status.textContent = '❌';
      status.style.color = '#A0522D';
    }
  }
  
  // Update progress bar fill
  let collectedCount = 0;
  if (inventory.apples) collectedCount++;
  if (inventory.flour) collectedCount++;
  if (inventory.cider) collectedCount++;
  
  const progressFill = document.getElementById('progressFill');
  const progressText = document.getElementById('progressText');
  
  if (progressFill) {
    const percentage = (collectedCount / 3) * 100;
    progressFill.style.width = percentage + '%';
  }
  
  if (progressText) {
    progressText.textContent = `${collectedCount}/3 Ingredients Collected`;
  }
}

function showCollectionEffect(itemType) {
  const itemNames = {
    apples: 'Fresh Apples',
    flour: 'Premium Flour', 
    cider: 'Apple Cider'
  };
  
  console.log(`✨ ${itemNames[itemType]} collected! ✨`);
}

function endDialogue() {
  gameState.inDialogue = false;
  gameState.currentDialogue = null;
  
  // Reset choice system state
  hideChoices();
  
  document.getElementById('dialogueBox').style.display = 'none';
}

function checkWinCondition() {
  return inventory.apples && inventory.flour && inventory.cider;
}

function showVictoryScreen() {
  gameState.gameWon = true;
  document.getElementById('victoryModal').style.display = 'flex';
  
  // Create beautiful confetti
  for (let i = 0; i < 20; i++) {
    setTimeout(() => {
      createConfetti();
    }, i * 100);
  }
}

function createConfetti() {
  console.log('🎉 Confetti! 🎉');
}

// Global functions for HTML
function startGame() {
  gameState.started = true;
  document.getElementById('introModal').style.display = 'none';
  
  setTimeout(() => {
    showInitialDialogue();
  }, 500);
}

function showInitialDialogue() {
  showDialogue('Lorelai', "Rory! I need your help making the perfect apple pie for the Autumn Festival. Can you gather the ingredients from around Stars Hollow?");
  gameState.inDialogue = true;
  
  // Override advance for initial dialogue
  const originalAdvance = advanceDialogue;
  window.advanceDialogue = () => {
    endDialogue();
    window.advanceDialogue = originalAdvance;
  };
}

function restartGame() {
  // Reset game state
  inventory = { apples: false, flour: false, cider: false };
  gameState = { started: false, inDialogue: false, showInventory: false, currentDialogue: null, dialogueIndex: 0, gameWon: false };
  player = { x: 12, y: 14, direction: 'down', moving: false, animFrame: 0 };
  
  // Reset UI
  updateInventoryUI();
  document.getElementById('victoryModal').style.display = 'none';
  document.getElementById('dialogueBox').style.display = 'none';
  document.getElementById('inventoryPanel').style.display = 'none';
  document.getElementById('introModal').style.display = 'flex';
}
