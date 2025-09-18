import { Tabs } from "expo-router";
import AntDesign from '@expo/vector-icons/AntDesign';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { SafeAreaView } from "react-native-safe-area-context";

export default function TabLayout() {
    return (
        <SafeAreaView style={{ flex: 1 }}>
            <Tabs
                screenOptions={{
                    tabBarStyle: {
                        borderTopWidth: 0,
                        elevation: 8,
                        shadowColor: '#000',
                        shadowOffset: { width: 0, height: -2 },
                        shadowOpacity: 0.1,
                        shadowRadius: 8,
                        height: 80,
                        paddingBottom: 20,
                        paddingTop: 10,
                    },
                    tabBarLabelStyle: {
                        fontSize: 12,
                        fontWeight: '600',
                    },
                    tabBarIconStyle: {
                        marginBottom: 4,
                    },
                }}
            >
                <Tabs.Screen
                    name="activities"
                    options={{
                        headerShown: false,
                        tabBarLabel: "Activités",
                        tabBarIcon: ({ color, focused }) => (
                            <MaterialCommunityIcons
                                name={focused ? "movie-open" : "movie-open-outline"}
                                size={focused ? 28 : 24}
                                color={color}
                            />
                        ),
                    }}
                />

                <Tabs.Screen
                    name="ideas"
                    options={{
                        headerShown: false,
                        tabBarLabel: "Idées",
                        tabBarIcon: ({ color, focused }) => (
                            <MaterialCommunityIcons
                                name={focused ? "lightbulb" : "lightbulb-outline"}
                                size={focused ? 28 : 24}
                                color={color}
                            />
                        ),
                    }}
                />

                <Tabs.Screen
                    name="statistics"
                    options={{
                        headerShown: false,
                        tabBarLabel: "Statistiques",
                        tabBarIcon: ({ color, focused }) => (
                            <AntDesign
                                name="barchart"
                                size={focused ? 28 : 24}
                                color={color}
                            />
                        ),
                    }}
                />
            </Tabs>
        </SafeAreaView>
    );
}
