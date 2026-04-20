import React from 'react';
import { Title } from '../atoms/Title';
import { Subtitle } from '../atoms/Subtitle';
import { DeviceMockup } from '../molecules/DeviceMockup';

export const MobileComingSoon: React.FC = () => {
  return (
    <>
      <Title>Mobile Game</Title>
      <Subtitle>Próximamente: Un juego diseñado específicamente para dispositivos móviles.</Subtitle>
      <DeviceMockup />
    </>
  );
};
