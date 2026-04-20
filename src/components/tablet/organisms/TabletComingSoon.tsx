import React from 'react';
import { Title } from '../atoms/Title';
import { Subtitle } from '../atoms/Subtitle';
import { DeviceMockup } from '../molecules/DeviceMockup';

export const TabletComingSoon: React.FC = () => {
  return (
    <>
      <Title>Tablet Game</Title>
      <Subtitle>Próximamente: Un juego diseñado específicamente para tablets.</Subtitle>
      <DeviceMockup />
    </>
  );
};
