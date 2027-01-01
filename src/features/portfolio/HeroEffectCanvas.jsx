import { useThree } from '@react-three/fiber';
import { SVG3D } from '3dsvg';
import { useEffect } from 'react';

function HeroRenderLoop({ active }) {
  const setFrameloop = useThree((state) => state.setFrameloop);

  useEffect(() => {
    setFrameloop(active ? 'always' : 'never');
  }, [active, setFrameloop]);

  return null;
}

export default function HeroEffectCanvas({ active, ...props }) {
  return (
    <SVG3D {...props}>
      <HeroRenderLoop active={active} />
    </SVG3D>
  );
}
