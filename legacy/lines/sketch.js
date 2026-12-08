let photo;
let blurPhoto;
let pieces = [];
let stay = 0;
let lastTime = 0;
let anchorX = 0;
let active = false;
let insideCanvas = false;

let inputX = 0;
let inputY = 0;


function preload() {
  photo = loadImage('3.png');
  blurPhoto = loadImage('blurPhoto3.png');
}

function setup() {

  let canvas = createCanvas(600, 710);
  canvas.elt.style.touchAction = 'none';

  canvas.elt.addEventListener('mouseenter', function() {
    insideCanvas = true;
  });

  canvas.elt.addEventListener('mouseleave', function() {
    insideCanvas = false;
  });

  // 获取手指在画布上的位置
  function updateTouch(event) {
    event.preventDefault();

    let touch = event.touches[0];
    let box = canvas.elt.getBoundingClientRect();

    inputX = (touch.clientX - box.left) * width / box.width;
    inputY = (touch.clientY - box.top) * height / box.height;

    active = true;
    insideCanvas =
      inputX >= 0 && inputX < width &&
      inputY >= 0 && inputY < height;
  }

  canvas.elt.addEventListener('touchstart', updateTouch, {
    passive: false
  });

  canvas.elt.addEventListener('touchmove', updateTouch, {
    passive: false
  });

  canvas.elt.addEventListener('touchend', function(event) {
    event.preventDefault();
    active = false;
    insideCanvas = false;
  }, {
    passive: false
  });

  canvas.elt.addEventListener('touchcancel', function() {
    active = false;
    insideCanvas = false;
  });

  pixelDensity(1);
  imageMode(CENTER);
  rectMode(CENTER);
  noStroke();

  fitCanvas();
}


function mouseMoved() {
  inputX = mouseX;
  inputY = mouseY;
  active = true;
}


// 计算停留时间并添加竖线
function draw() {
  image(blurPhoto, width / 2, height / 2, width, height);
  noTint();

  let time = millis() / 1000;

  if (active && insideCanvas &&
      inputX >= 0 && inputX < width) {

    if (abs(inputX - anchorX) > 35) {
      stay = 0;
      anchorX = inputX;
    }

    stay = stay + deltaTime / 1000;

    if (stay > 6) {
      stay = 6;
    }

    if (time - lastTime >= 0.15) {
      addPiece(time);
      lastTime = time;
    }

  } else {
    stay = stay - deltaTime / 1000;

    if (stay < 0) {
      stay = 0;
    }
  }

  for (let i = pieces.length - 1; i >= 0; i--) {
    if (time - pieces[i].born >= 10 + 255 / 18) {
      pieces.splice(i, 1);
    }
  }

  for (let i = 0; i < pieces.length; i++) {
    drawPiece(pieces[i], time);
  }
}


// 设置竖线的位置和放大效果
function addPiece(time) {
  let w = random(20, 50) * (1 + stay * 0.08);
  let zoom = 1.2 + stay * 0.7;
  let sw = w / zoom * photo.width / width;
  let sh = photo.height / zoom;

  pieces.push({
    x: inputX + random(-24, 24),

    w: w,

    sx: constrain(
      inputX / width * photo.width - sw / 2,
      0, photo.width - sw
    ),

    sy: (photo.height - sh) / 2,

    sw: sw,
    sh: sh,

    born: time
  });

  if (pieces.length > 180) {
    pieces.shift();
  }
}


// 绘制竖线
function drawPiece(p, time) {
  let age = time - p.born;
  let open = age / 0.1;

  if (open > 1) {
    open = 1;
  }

  let opacity = 255;

  if (age > 10) {
    opacity = 255 - (age - 10) * 18;
  }

  push();
  translate(p.x, height / 2);
  scale(0.88 + 0.12 * open, 1);

  fill(0, opacity * 0.15 * open);
  rect(3, 0, p.w + 4, height);

  fill(235, 229, 215, opacity * open);
  rect(0, 0, p.w + 2, height);

  image(photo, 0, 0, p.w, height, p.sx, p.sy, p.sw, p.sh);

  pop();
}


// 让照片按比例放大并居中
function fitCanvas() {
  let canvas = document.querySelector('canvas');
  let scale = Math.min(
    window.innerWidth / 600,
    window.innerHeight / 710
  );

  canvas.style.width = 600 * scale + 'px';
  canvas.style.height = 710 * scale + 'px';
  canvas.style.position = 'fixed';
  canvas.style.left = '50%';
  canvas.style.top = '50%';
  canvas.style.transform = 'translate(-50%, -50%)';

  document.body.style.margin = '0';
  document.body.style.background = 'black';
}


function windowResized() {
  fitCanvas();
}


function doubleClicked() {
  fullscreen(!fullscreen());
}