gsap.from(".title",{
  y:100,
  opacity:0,
  duration:1.5,
  ease:"power4.out"
})

gsap.from(".subtitle",{
  y:50,
  opacity:0,
  duration:1.5,
  delay:0.3
})
const lenis = new Lenis()

function raf(time){
  lenis.raf(time)
  requestAnimationFrame(raf)
}

requestAnimationFrame(raf)
const lenis = new Lenis()

function raf(time){
  lenis.raf(time)
  requestAnimationFrame(raf)
}

requestAnimationFrame(raf)