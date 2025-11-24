const starCount = 300;
for (let i = 0; i < starCount; i++) {
    const star = document.createElement("div");
    const size = Math.random() * 1.5 + 0.3;
    star.className = "star";
    star.style.width = `${size}px`;
    star.style.height = `${size}px`;
    star.style.top = `${Math.random() * 100}vh`;
    star.style.left = `${Math.random() * 100}vw`;
    star.style.opacity = Math.random() * 0.8 + 0.2;
    document.body.appendChild(star);
}