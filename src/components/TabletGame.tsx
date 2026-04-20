import React from 'react';
import { TabletLayout } from './tablet/templates/TabletLayout';
import { TabletComingSoon } from './tablet/organisms/TabletComingSoon';

const TabletGame: React.FC = () => {
  return (
    <TabletLayout>
      <TabletComingSoon />
    </TabletLayout>
  );
};

export default TabletGame;
