import { Drawer } from 'expo-router/drawer';

import Sidebar from '../../components/Sidebar';

export default function DrawerLayout() {
  return (
    <Drawer drawerContent={(props) => <Sidebar {...props} />}
      screenOptions={{
        headerShown: false, drawerType: 'front', drawerStyle: { width: '82%', backgroundColor: '#021B2E' },
        overlayColor: 'rgba(2, 27, 46, 0.55)', swipeEdgeWidth: 60,
      }}>
      <Drawer.Screen name="(tabs)" />
    </Drawer>
  );
}
