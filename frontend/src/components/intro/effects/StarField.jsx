import {
  useEffect,
  useRef
} from "react";

const StarField = () => {

  const canvasRef = useRef(null);


  useEffect(() => {

    const canvas =
      canvasRef.current;

    const ctx =
      canvas.getContext("2d");


    let width =
      window.innerWidth;

    let height =
      window.innerHeight;

    canvas.width = width;
    canvas.height = height;


    const stars = [];

    for (let i = 0; i < 220; i++) {

      stars.push({

        x:
          Math.random() * width,

        y:
          Math.random() * height,

        radius:
          Math.random() * 1.8,

        opacity:
          Math.random(),

        speed:
          Math.random() * 0.02
      });
    }


    const bigStars = [];

    for (let i = 0; i < 14; i++) {

      bigStars.push({

        x:
          Math.random() * width,

        y:
          Math.random() * height,

        radius:
          2 + Math.random() * 2
      });
    }


    const render = () => {

      ctx.clearRect(
        0,
        0,
        width,
        height
      );


      stars.forEach((star) => {

        star.opacity +=
          star.speed;

        if (
          star.opacity >= 1 ||
          star.opacity <= 0.2
        ) {

          star.speed *= -1;
        }


        ctx.beginPath();

        ctx.arc(
          star.x,
          star.y,
          star.radius,
          0,
          Math.PI * 2
        );

        ctx.fillStyle =
          `rgba(255,255,255,${star.opacity})`;

        ctx.fill();
      });


      bigStars.forEach((star) => {

        ctx.beginPath();

        ctx.arc(
          star.x,
          star.y,
          star.radius,
          0,
          Math.PI * 2
        );

        ctx.fillStyle =
          "#A5F3FC";

        ctx.shadowBlur = 15;

        ctx.shadowColor =
          "#67E8F9";

        ctx.fill();
      });


      requestAnimationFrame(
        render
      );
    };


    render();


    const resize = () => {

      width =
        window.innerWidth;

      height =
        window.innerHeight;

      canvas.width = width;
      canvas.height = height;
    };


    window.addEventListener(
      "resize",
      resize
    );


    return () => {

      window.removeEventListener(
        "resize",
        resize
      );
    };

  }, []);


  return (

    <canvas

      ref={canvasRef}

      style={{
        position: "absolute",

        inset: 0,

        width: "100%",

        height: "100%",

        pointerEvents: "none",

        zIndex: 1
      }}
    />
  );
};

export default StarField;