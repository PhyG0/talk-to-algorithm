  import binarySearch from "../core/algorithm/binarysearch/core.js";
  import Camera from "../core/animation/camera.js";
  import Vector from "../core/common/vector.js";
  import Screen from "../core/animation/screen.js";
  import { ArrayVisualizer } from "../core/animation/array/core.js";

window.onload = function() {
  let main = new Screen(1300, 700)
  main.setDescription('Visualizing the steps of the binary search algorithm on a sorted array.')

  const nextBtn = document.getElementById('next');
  const prevBtn = document.getElementById('prev');

  let ctx = main.getContext()

  let camera = new Camera({
    position: new Vector(0, 0),
    c: ctx,
    zoom: 1,
  })

  let av = new ArrayVisualizer(binarySearch.heap.array, new Vector(-470, 0))
  window.av = av;

  function highlightIndices() {
    av.clearAllLabels()
    av.clearAllHighlights()
    av.enableAll()
    av.addLabel(binarySearch.heap.targetIndex, "target", { color: "blue", position: "bottom", offset: 80 })
    if(binarySearch.heap.low === binarySearch.heap.mid || binarySearch.heap.high === binarySearch.heap.mid) {
      av.addLabel(binarySearch.heap.mid, "mid", { color: "yellow", position: "bottom" })
    }else{
      av.addLabel(binarySearch.heap.mid, "mid", { color: "yellow", position: "top" })
    }
    av.addLabel(binarySearch.heap.low, "low", { color: "green" })
    av.addLabel(binarySearch.heap.high, "high", { color: "green" })
    av.highlight(binarySearch.heap.mid, "#22c55e")
    av.highlight(binarySearch.heap.low, "#ee23dd")
    av.highlight(binarySearch.heap.high, "#ee23dd")
    if(binarySearch.heap.low > 0) {
      av.disableRange(0, binarySearch.heap.low - 1)
    }
    if(binarySearch.heap.high < av.boxes.length - 1) {
      av.disableRange(binarySearch.heap.high + 1, av.boxes.length - 1)
    }

    if(av.boxes[binarySearch.heap.mid]) {
      camera.setTarget({ center: av.boxes[binarySearch.heap.mid].position })
    }else{
      camera.setTarget({ center: new Vector(0, 0) })
    }

  }


  nextBtn.onclick = async () => {
    if(av.isAnimating()) return;
    binarySearch.forward()
    main.setDescription(binarySearch.getCurrentStepDescription())
    highlightIndices()
  }

  prevBtn.onclick = async () => {
    if(av.isAnimating()) return;
    binarySearch.backward()
    main.setDescription(binarySearch.getCurrentStepDescription())
    highlightIndices()
  }

  // Main draw function
  function draw(ctx) {
    ctx.clearRect(0, 0, main.width, main.height)
    
    ctx.fillStyle = "#0a0a15"
    ctx.fillRect(0, 0, main.width, main.height)

    camera.draw(() => {
      av.draw(ctx)
    })
    
  }

  function update(dt) {
    camera.update()
    camera.follow()
    av.update(dt)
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

}