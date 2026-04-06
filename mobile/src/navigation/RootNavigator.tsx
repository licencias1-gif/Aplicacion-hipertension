import { Ionicons } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import { useResponsive } from '../lib/responsive';
import { ComplianceScreen } from '../screens/ComplianceScreen';
import { EducationScreen } from '../screens/EducationScreen';
import { EvaluationScreen } from '../screens/EvaluationScreen';
import { MonitorScreen } from '../screens/MonitorScreen';
import { PatientProfileScreen } from '../screens/PatientProfileScreen';
import { elegant } from '../theme/elegant';

export type RootTabParamList = {
  Monitor: undefined;
  Profile: undefined;
  Education: undefined;
  Evaluation: undefined;
  Compliance: undefined;
};

const Tab = createBottomTabNavigator<RootTabParamList>();

export function RootNavigator() {
  const r = useResponsive();
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: elegant.gold,
        tabBarInactiveTintColor: elegant.muted,
        tabBarLabelStyle: {
          fontSize: r.isTablet ? 14 : 13,
          fontWeight: '700',
          marginBottom: 4,
        },
        tabBarItemStyle: { paddingTop: 4 },
        tabBarStyle: {
          backgroundColor: elegant.bg,
          borderTopColor: elegant.cardBorder,
          height: r.tabBarHeight,
          paddingTop: 6,
          paddingBottom: r.isTablet ? 12 : 8,
        },
      }}
    >
      <Tab.Screen
        name="Monitor"
        component={MonitorScreen}
        options={{
          title: 'Monitoreo',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="pulse-outline" color={color} size={r.isTablet ? size + 6 : size + 4} />
          ),
        }}
      />
      <Tab.Screen
        name="Profile"
        component={PatientProfileScreen}
        options={{
          title: 'Perfil',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="person-circle-outline" color={color} size={r.isTablet ? size + 6 : size + 4} />
          ),
        }}
      />
      <Tab.Screen
        name="Education"
        component={EducationScreen}
        options={{
          title: 'Educación',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="book-outline" color={color} size={r.isTablet ? size + 6 : size + 4} />
          ),
        }}
      />
      <Tab.Screen
        name="Evaluation"
        component={EvaluationScreen}
        options={{
          title: 'Evaluación',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="analytics-outline" color={color} size={r.isTablet ? size + 6 : size + 4} />
          ),
        }}
      />
      <Tab.Screen
        name="Compliance"
        component={ComplianceScreen}
        options={{
          title: 'Marco legal',
          tabBarIcon: ({ color, size }) => (
            <Ionicons
              name="shield-checkmark-outline"
              color={color}
              size={r.isTablet ? size + 6 : size + 4}
            />
          ),
        }}
      />
    </Tab.Navigator>
  );
}
