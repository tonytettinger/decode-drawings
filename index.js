const uploadVideoButton = document.querySelector("#video-upload");
const video = document.querySelector("#video-player");
const c = document.getElementById("video-canvas");
let ctx = c.getContext("2d");
uploadVideoButton.addEventListener("change", (e) => {
  const media = URL.createObjectURL(e.srcElement.files[0]);
  video.src = media;
  video.play();
});

video.addEventListener("loadeddata", initCanvas);

function initCanvas() {
  console.log("fsf", video);
  c.width = video.videoWidth;
  c.height = video.videoHeight;
  playVideo();
}

function playVideo() {
  ctx.drawImage(video, 0, 0);
  requestAnimationFrame(playVideo);
}
