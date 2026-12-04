"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2, MousePointer2, RotateCcw, RotateCw } from "lucide-react";

import { Button } from "@/components/ui/button";

type Status = "loading" | "ready" | "error";
type ViewerApi = {
  rotate: (delta: number) => void;
};

export function VoxelViewer({
  src,
  alt,
}: {
  src: string;
  alt: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const apiRef = useRef<ViewerApi | null>(null);
  const [status, setStatus] = useState<Status>("loading");

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let cancelled = false;
    const cleanups: Array<() => void> = [];

    async function setup() {
      try {
        const THREE = await import("three");
        const [{ GLTFLoader }, { OrbitControls }] = await Promise.all([
          import("three/examples/jsm/loaders/GLTFLoader.js"),
          import("three/examples/jsm/controls/OrbitControls.js"),
        ]);

        if (cancelled || !container) return;

        const reduceMotion = window.matchMedia(
          "(prefers-reduced-motion: reduce)",
        ).matches;

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 1000);
        const renderer = new THREE.WebGLRenderer({
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
        });

        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.15;
        renderer.setClearColor(0x000000, 0);
        renderer.domElement.className =
          "size-full cursor-grab touch-none active:cursor-grabbing";
        container.appendChild(renderer.domElement);

        scene.add(new THREE.HemisphereLight(0xeaffdd, 0x07100a, 2.4));

        const keyLight = new THREE.DirectionalLight(0xffffff, 3.4);
        keyLight.position.set(4, 6, 4);
        scene.add(keyLight);

        const rimLight = new THREE.DirectionalLight(0xb6e36b, 2.2);
        rimLight.position.set(-5, 2, -4);
        scene.add(rimLight);

        const fillLight = new THREE.DirectionalLight(0x9ad7c2, 1.4);
        fillLight.position.set(-3, -2, 3);
        scene.add(fillLight);

        const controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controls.dampingFactor = 0.08;
        controls.enablePan = false;
        controls.rotateSpeed = 0.8;
        controls.zoomSpeed = 0.8;
        controls.autoRotate = !reduceMotion;
        controls.autoRotateSpeed = 1.25;
        controls.addEventListener("start", () => {
          controls.autoRotate = false;
        });

        apiRef.current = {
          rotate: (delta: number) => {
            controls.autoRotate = false;
            const target = controls.target;
            const offset = camera.position.clone().sub(target);
            const angle = Math.atan2(offset.x, offset.z) + delta;
            const radius = Math.hypot(offset.x, offset.z);

            camera.position.set(
              target.x + Math.sin(angle) * radius,
              target.y + offset.y,
              target.z + Math.cos(angle) * radius,
            );
            camera.lookAt(target);
            controls.update();
          },
        };

        const loader = new GLTFLoader();
        loader.load(
          src,
          (gltf) => {
            if (cancelled) return;

            const model = gltf.scene;
            const initialBox = new THREE.Box3().setFromObject(model);
            const initialSize = initialBox.getSize(new THREE.Vector3());
            const maxDimension =
              Math.max(initialSize.x, initialSize.y, initialSize.z) || 1;
            const targetSize = 3;
            model.scale.setScalar(targetSize / maxDimension);
            model.updateMatrixWorld(true);

            const box = new THREE.Box3().setFromObject(model);
            const size = box.getSize(new THREE.Vector3());
            const center = box.getCenter(new THREE.Vector3());

            model.position.sub(center);
            model.updateMatrixWorld(true);

            model.traverse((object) => {
              if (!(object instanceof THREE.Mesh)) return;
              object.castShadow = false;
              object.receiveShadow = false;
              const materials = Array.isArray(object.material)
                ? object.material
                : [object.material];

              for (const material of materials) {
                if ("envMapIntensity" in material) {
                  material.envMapIntensity = 1;
                }
                material.needsUpdate = true;
              }
            });

            scene.add(model);

            const aspect = container.clientWidth / Math.max(container.clientHeight, 1);
            camera.aspect = aspect;
            const fitHeight =
              (size.y / 2) / Math.tan((camera.fov * Math.PI) / 360);
            const fitWidth =
              (size.x / 2) /
              (Math.tan((camera.fov * Math.PI) / 360) * Math.max(aspect, 0.6));
            const distance = Math.max(fitHeight, fitWidth) * 1.28;
            const viewDirection = new THREE.Vector3(0.55, 0.25, 1).normalize();

            camera.position.copy(viewDirection.multiplyScalar(distance));
            camera.near = Math.max(0.01, distance / 100);
            camera.far = distance * 20;
            camera.updateProjectionMatrix();
            controls.target.set(0, 0, 0);
            controls.minDistance = distance * 0.6;
            controls.maxDistance = distance * 2.2;
            controls.update();

            setStatus("ready");
          },
          undefined,
          (error) => {
            console.error("No se pudo cargar el modelo voxel", error);
            if (!cancelled) setStatus("error");
          },
        );

        const resize = () => {
          const width = container.clientWidth;
          const height = container.clientHeight;
          if (width === 0 || height === 0) return;

          camera.aspect = width / height;
          camera.updateProjectionMatrix();
          renderer.setSize(width, height, false);
        };

        resize();
        const resizeObserver = new ResizeObserver(resize);
        resizeObserver.observe(container);

        let animationFrame = 0;
        const animate = () => {
          animationFrame = window.requestAnimationFrame(animate);
          controls.update();
          renderer.render(scene, camera);
        };
        animate();

        cleanups.push(() => {
          window.cancelAnimationFrame(animationFrame);
          resizeObserver.disconnect();
          controls.dispose();
          scene.traverse((object) => {
            if (!(object instanceof THREE.Mesh)) return;
            object.geometry.dispose();
            const materials = Array.isArray(object.material)
              ? object.material
              : [object.material];
            for (const material of materials) {
              material.dispose();
            }
          });
          renderer.dispose();
          renderer.forceContextLoss();
          renderer.domElement.remove();
        });
      } catch (error) {
        console.error("No se pudo inicializar el visor 3D", error);
        if (!cancelled) setStatus("error");
      }
    }

    setup();

    return () => {
      cancelled = true;
      apiRef.current = null;
      for (const cleanup of cleanups.reverse()) cleanup();
    };
  }, [src]);

  function rotate(delta: number) {
    apiRef.current?.rotate(delta);
  }

  return (
    <div className="relative overflow-hidden rounded-2xl border border-border/70 bg-card">
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,color-mix(in_oklch,var(--brand)_13%,transparent),transparent_65%)]"
        aria-hidden="true"
      />
      <div
        ref={containerRef}
        tabIndex={0}
        role="application"
        aria-label={alt}
        onPointerDown={(event) => event.currentTarget.focus()}
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft") {
            event.preventDefault();
            rotate(-Math.PI / 12);
          }
          if (event.key === "ArrowRight") {
            event.preventDefault();
            rotate(Math.PI / 12);
          }
        }}
        className="relative aspect-[4/3] w-full outline-none focus-visible:ring-2 focus-visible:ring-brand/45"
      />

      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4">
        <p className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-background/75 px-3 py-1.5 text-[0.68rem] text-muted-foreground backdrop-blur">
          <MousePointer2 className="size-3 text-brand" aria-hidden="true" />
          Arrastra para girar
        </p>
        <div className="pointer-events-auto flex gap-1.5">
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={() => rotate(-Math.PI / 12)}
            aria-label="Girar el modelo a la izquierda"
            className="bg-background/75 backdrop-blur"
          >
            <RotateCcw className="size-4" aria-hidden="true" />
          </Button>
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={() => rotate(Math.PI / 12)}
            aria-label="Girar el modelo a la derecha"
            className="bg-background/75 backdrop-blur"
          >
            <RotateCw className="size-4" aria-hidden="true" />
          </Button>
        </div>
      </div>

      <span className="sr-only" aria-live="polite">
        {status === "loading"
          ? "Cargando modelo 3D"
          : status === "error"
            ? "No se pudo cargar el modelo 3D"
            : "Modelo 3D cargado. Arrastra o usa las flechas para girarlo."}
      </span>

      {status === "loading" ? (
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-3 bg-card/70 backdrop-blur-sm">
          <Loader2 className="size-5 animate-spin text-brand" aria-hidden="true" />
          <p className="text-xs text-muted-foreground">Cargando a Glitch…</p>
        </div>
      ) : null}

      {status === "error" ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-card/85 px-6 text-center">
          <p className="font-serif text-xl">Glitch no ha salido de su madriguera.</p>
          <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
            No se pudo cargar el modelo 3D. Prueba a recargar la página.
          </p>
        </div>
      ) : null}
    </div>
  );
}
