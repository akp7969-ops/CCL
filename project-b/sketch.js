let scene = 0; // 0 = start;1 = catch the seeds;2 = place the diary;3 = end

let moments = [
  "Aug 13, 2025 - First last day of high school",
  "Oct 27, 2025 - Took graduation portraits",
  "Mar 9, 2026 - Saw the Eiffel Tower in Paris for the first time",
  "Mar 29, 2026 - Senior trip to Shanghai",
  "May 22, 2026 - Graduation!",
  "Jun 25, 2026 - Traveled to the States for a month",
  "Aug 23, 2026 - Officially in college!"
];

let seeds = [];   // one seed/berry = one of my little moments
let count = 0;    // how many seeds i caught

let wind = 0;
let windSound;

let treeX = 450;
let groundY = 480;
let diaryX = 70;
let diaryY = 540;

let spotX = 540;  // where the X is

function setup() {
  createCanvas(800, 600);

  for (let i = 0; i < moments.length; i++) {
    seeds.push(new Seed(moments[i], i));
  }

  windSound = new p5.Noise("pink");
  windSound.amp(0);
}

function draw() {
  background(135, 195, 235);

  // faster the mouse --> stronger the wind
  let mouseSpeed = abs(mouseX - pmouseX);
  wind = wind + (mouseSpeed - wind) * 0.05;

  // wind sound: louder with more wind
  let volume = map(wind, 0, 40, 0.05, 0.6, true);
  windSound.amp(volume, 0.1);

  // ground
  noStroke();
  fill(110, 180, 90);
  rect(0, groundY, width, height - groundY);

  drawTree();

  if (scene == 0) {
    startScreen();
  } else if (scene == 1) {
    seedScreen();
  } else if (scene == 2) {
    placeScreen();
  } else if (scene == 3) {
    endScreen();
  }
}

function drawTree() {
  let sway = map(noise(frameCount * 0.01), 0, 1, -0.05, 0.05) + wind * 0.004;

  push();
  translate(treeX, groundY);
  rotate(sway);
  noStroke();
  fill(120, 80, 50);
  rect(-15, -150, 30, 150);
  fill(60, 140, 70);
  circle(0, -200, 150);
  circle(-65, -155, 110);
  circle(65, -155, 110);
  pop();
}

function startScreen() {
  fill(255);
  textAlign(CENTER);
  textSize(48);
  text("Dear Future,", width / 2, 120);
  textSize(18);
  text("I'm leaving a diary of little moments under this tree.", width / 2, 160);
  text("Click to begin (sound on!)", width / 2, 200);
}

function seedScreen() {
  for (let i = 0; i < seeds.length; i++) {
    seeds[i].update();
    seeds[i].display();
  }

  // show the words of the seed the mouse is on
  for (let i = 0; i < seeds.length; i++) {
    if (seeds[i].isHovered()) {
      seeds[i].showWords();
    }
  }

  drawDiary(diaryX, diaryY);
  fill(255);
  textAlign(LEFT);
  textSize(16);
  text(count + " / " + moments.length, diaryX + 30, diaryY + 6);

  textAlign(CENTER);
  textSize(20);
  text("Pick the berries to see each of my little moments in my diary.", width / 2, 40);

  // put diary
  if (count == moments.length) {
    scene = 2;
  }
}

function placeScreen() {
  // the diary is still in the corner
  drawDiary(diaryX, diaryY);

  // the X under the tree
  stroke(255);
  strokeWeight(4);
  line(spotX - 12, groundY - 12, spotX + 12, groundY + 12);
  line(spotX + 12, groundY - 12, spotX - 12, groundY + 12);

  noStroke();
  fill(255);
  textAlign(CENTER);
  textSize(20);
  text("Click the X to leave the diary under the tree.", width / 2, 40);
}

function endScreen() {
  // the diary sits on the X
  drawDiary(spotX, groundY - 12);

  noStroke();
  fill(255);
  textAlign(CENTER);
  textSize(36);
  text("Dear Future,", width / 2, 70);
  textSize(18);
  text("Under this tree is my diary.", width / 2, 110);
  text("It holds one year of my little moments:", width / 2, 135);
  text("from my first day of senior year, to moments after that.", width / 2, 160);
  text("I wonder if anyone will every be albe to find my diary", width / 2, 185);
  text("- me, 2026", width / 2, 220);
}

function drawDiary(x, y) {
  noStroke();
  fill(150, 60, 80);
  rect(x - 18, y - 12, 36, 24, 3);
  fill(255, 210, 80);
  rect(x + 6, y - 12, 4, 24);
}

function mousePressed() {
  if (scene == 0) {
    userStartAudio();
    windSound.start();
    scene = 1;
  } else if (scene == 1) {
    for (let i = 0; i < seeds.length; i++) {
      if (seeds[i].isHovered()) {
        seeds[i].caught = true;
        count = count + 1;
      }
    }
  } else if (scene == 2) {
    // clicked on the X?
    if (dist(mouseX, mouseY, spotX, groundY) < 30) {
      scene = 3;
    }
  }
}

// ------------------------------------------------------------
// one berry = one little moment
class Seed {
  constructor(words, i) {
    this.words = words;
    this.angle = i * TWO_PI / moments.length;
    this.distance = random(100, 160);
    this.x = 0;
    this.y = 0;
    this.caught = false;
  }

  update() {
    if (this.caught == false) {
      // float in a circle around the tree; wind makes them go faster
      this.angle = this.angle + 0.004 + wind * 0.0005;
      this.x = treeX + cos(this.angle) * this.distance;
      this.y = groundY - 190 + sin(this.angle) * this.distance * 0.6;
    } else {
      // fly into the diary
      this.x = this.x + (diaryX - this.x) * 0.1;
      this.y = this.y + (diaryY - this.y) * 0.1;
    }
  }

  display() {
    // once it reaches the diary, don't draw it anymore
    if (this.caught && dist(this.x, this.y, diaryX, diaryY) < 5) {
      return;
    }
    noStroke();
    fill(255, 210, 80);
    circle(this.x, this.y, 14);
  }

  isHovered() {
    return this.caught == false && dist(mouseX, mouseY, this.x, this.y) < 15;
  }

  showWords() {
    textSize(16);
    let w = textWidth(this.words) + 20;
    let boxX = constrain(this.x - w / 2, 10, width - w - 10);
    noStroke();
    fill(255);
    rect(boxX, this.y - 50, w, 30, 8);
    fill(50);
    textAlign(LEFT);
    text(this.words, boxX + 10, this.y - 30);
  }
}