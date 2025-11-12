import binarySearch from "../core/algorithm/binarysearch/core.js";
import Camera from "../core/animation/camera.js";
import Vector from "../core/common/vector.js";
import Screen from "../core/animation/screen.js";
import { Box } from "../core/animation/array/core.js";
import { ArrayVisualizer } from "../core/animation/array/core.js";

let main = new Screen(1300, 700)
main.setTitle('Binary Search Visualization')
main.setDescription('AI-powered teaching with intelligent visualization control')

let ctx = main.getContext()

let camera = new Camera({
  position: new Vector(0, 0),
  c: ctx,
  zoom: 1,
})

let av = new ArrayVisualizer(binarySearch.heap.array)
window.av = av;

async function moment() {

  await av.swap(0, 6, 1)
  await av.move(new Vector(-100, 0))
  await av.swap(1, 5, 1)
  await av.move(new Vector(-200, 0))
  await av.swap(0, 6, 1)
}

moment()

// camera.setTarget({ center: new Vector(0, 0) })

// let boxItem = new Box(5, new Vector(0, 0))
// window.box = boxItem

// let boxItem2 = new Box(5, new Vector(-100, 0))
// window.box2 = boxItem2

// async function moment() {
//   boxItem.moveTo(new Vector(300, 0), 1)
//   boxItem2.moveTo(new Vector(0, 0), 1)
//   await boxItem2.moveTo(new Vector(-300, 0), 1)
//   await boxItem.moveTo(new Vector(0, 0), 2)
//   boxItem.bounce(30, 0.7, Infinity)
//   boxItem2.bounce(20, 1, Infinity)
// }

// moment()


// Main draw function
function draw(ctx) {
  ctx.clearRect(0, 0, main.width, main.height)
  
  ctx.fillStyle = "#0a0a15"
  ctx.fillRect(0, 0, main.width, main.height)

  camera.draw(() => {
    // boxItem.draw(ctx)
    // boxItem2.draw(ctx)
    av.draw(ctx)
  })
  
}

function update(dt) {
  camera.update()
  camera.follow()
  av.update(dt)
  // boxItem.update(dt)
  // boxItem2.update(dt)
}

let prev = performance.now();

function loop() {
  main._resize()
  let now = performance.now();
  let dt = (now - prev) / 1000;
  draw(ctx)
  update(Math.min(dt, 0.033))
  prev = now
  requestAnimationFrame(loop)
}



loop()