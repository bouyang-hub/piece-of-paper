let photo;
let blurPhoto;
let pieces = [];
let stay = 0;
let lastTime = 0;
let anchorX = 0;
let anchorY = 0;
let active = false;
let insideCanvas = false;
let inputX = 0;
let inputY = 0;


function preload() {
  photo = loadImage('1.png');
  blurPhoto = loadImage('blurPhoto1.png');
}

function setup() {

  let canvas = createCanvas(600, 710);
  canvas.elt.style.touchAction = 'none';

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

canvas.elt.addEventListener('touchstart', updateTouch, { passive: false });
canvas.elt.addEventListener('touchmove', updateTouch, { passive: false });
canvas.elt.addEventListener('touchend', function(event) {
  event.preventDefault();
  active = false;
  insideCanvas = false;
}, { passive: false });

canvas.elt.addEventListener('touchcancel', function() {
  active = false;
  insideCanvas = false;
});
  canvas.elt.addEventListener('mouseenter', function() {
    insideCanvas = true;
  });


  canvas.elt.addEventListener('mouseleave', function() {
    insideCanvas = false;
  });

  pixelDensity(1);
  imageMode(CENTER);
  noStroke();
  fitCanvas();
}

function mouseMoved() {
  inputX = mouseX;
  inputY = mouseY;
  active = true;
}





//计算时间加纸片
function draw() {
  image(blurPhoto, width / 2, height / 2, width, height);
  noTint();

  let time = millis() / 1000;

  if (active && insideCanvas &&
      inputX >= 0 && inputX < width &&
      inputY >= 0 && inputY < height) {

    if (dist(inputX, inputY, anchorX, anchorY) > 35) {
      stay = 0;
      anchorX = inputX;
      anchorY = inputY;
    }

    stay = stay + deltaTime / 1000;

    if (stay > 6) {
      stay = 6;
    }
    
    //调用 addPiece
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




// 设置调用和放大纸片
function addPiece(time) {
  let size = random(0.75, 1.25) * (110 + stay * 22);
  let zoom = 1.2 + stay * 0.7;

  let sw = size / zoom * photo.width / width;
  let sh = size / zoom * photo.height / height;

  pieces.push({
    x: inputX + random(-24, 24),
    y: inputY + random(-20, 20),

    size: size,

    sx: constrain(inputX / width * photo.width - sw / 2, 0, photo.width - sw),
    sy: constrain(inputY / height * photo.height - sh / 2, 0, photo.height - sh),

    sw: sw,
    sh: sh,

    angle: random(-0.13, 0.13),
    born: time
  });

  // 限制数量
  if (pieces.length > 180) {
    pieces.shift();
  }
}





// 纸片效果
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
  translate(p.x, p.y);
  rotate(p.angle);
  scale(0.88 + 0.12 * open);

  let outer = p.size / 2;
  let inner = p.size * 0.28;

  drawingContext.save();
  ringPath(4, 7, outer + 3, inner - 3);
  drawingContext.clip('evenodd');

  fill(0, opacity * 0.15 * open);
  circle(4, 7, p.size + 6);

  drawingContext.restore();

  drawingContext.save();
  ringPath(0, 0, outer + 1.5, inner - 1.5);
  drawingContext.clip('evenodd');

  fill(235, 229, 215, opacity * open);
  circle(0, 0, p.size + 3);

  drawingContext.restore();

//调用 ringPath
  drawingContext.save();
  ringPath(0, 0, outer, inner);
  drawingContext.clip('evenodd');

  image(photo, 0, 0, p.size, p.size, p.sx, p.sy, p.sw, p.sh);

  drawingContext.restore();

  pop();
}


// 设置 ringPath
function ringPath(x, y, outer, inner) {
  drawingContext.beginPath();

  drawingContext.arc(x, y, outer, 0, TWO_PI);
  drawingContext.closePath();

  drawingContext.moveTo(x + inner, y);
  drawingContext.arc(x, y, inner, 0, TWO_PI);
  drawingContext.closePath();
}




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