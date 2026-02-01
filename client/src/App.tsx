import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Layout } from "@/components/layout/Layout";
import { useInventoryStore } from "@/lib/store";
import { useEffect } from "react";
import NotFound from "@/pages/not-found";
import { useAuth } from "@/lib/hooks";

// Pages
import Landing from "@/pages/Landing";
import Login from "@/pages/Login";
import ForgotPassword from "@/pages/ForgotPassword";
import ResetPassword from "@/pages/ResetPassword";
import Dashboard from "@/pages/Dashboard";
import Locations from "@/pages/Locations";
import LocationDetail from "@/pages/LocationDetail";
import RoomDetail from "@/pages/RoomDetail";
import ContainerDetail from "@/pages/ContainerDetail";
import Scan from "@/pages/Scan";
import Search from "@/pages/Search";
import ItemDetail from "@/pages/ItemDetail";
import Members from "@/pages/Members";
import Settings from "@/pages/Settings";

// Assets
import glovesImg from "@assets/generated_images/kids_winter_gloves_in_a_storage_bin.png";
import drillImg from "@assets/generated_images/cordless_power_drill_on_a_workbench.png";
import xmasImg from "@assets/generated_images/box_of_christmas_decorations.png";
import campingImg from "@assets/generated_images/camping_tent_packed_in_bag.png";

function ProtectedRoute({ component: Component, ...rest }: any) {
  const { data: authUser, isLoading } = useAuth();
  const { user: storeUser, login } = useInventoryStore();
  const [_, setLocation] = useLocation();

  useEffect(() => {
    // Sync auth data with store
    if (authUser && !storeUser) {
      login(authUser.email);
    }
  }, [authUser, storeUser, login]);

  useEffect(() => {
    // Only redirect after loading is complete and user is definitely not authenticated
    if (!isLoading && !authUser) {
      setLocation("/login");
    }
  }, [authUser, isLoading, setLocation]);

  // Show nothing while checking auth to prevent flash
  if (isLoading) return null;
  if (!authUser) return null;

  return (
     <Layout>
        <Component {...rest} />
     </Layout>
  );
}

function Router() {
  const { user } = useInventoryStore();
  
  return (
    <Switch>
      <Route path="/" component={Landing} />
      <Route path="/login" component={Login} />
      <Route path="/forgot-password" component={ForgotPassword} />
      <Route path="/reset-password" component={ResetPassword} />
      
      {/* Protected Routes wrapped in Layout */}
      <Route path="/dashboard">
         {() => <ProtectedRoute component={Dashboard} />}
      </Route>
      <Route path="/locations">
         {() => <ProtectedRoute component={Locations} />}
      </Route>
      <Route path="/locations/:id">
         {() => <ProtectedRoute component={LocationDetail} />}
      </Route>
       <Route path="/locations/:locationId/rooms/:roomId">
         {() => <ProtectedRoute component={RoomDetail} />}
      </Route>
      <Route path="/containers/:id">
         {() => <ProtectedRoute component={ContainerDetail} />}
      </Route>
      <Route path="/browse">
         {() => <ProtectedRoute component={Locations} />} {/* Reuse Locations as browse root */}
      </Route>
      <Route path="/scan">
         {() => <ProtectedRoute component={Scan} />}
      </Route>
      <Route path="/search">
         {() => <ProtectedRoute component={Search} />}
      </Route>
      <Route path="/item/:id">
         {() => <ProtectedRoute component={ItemDetail} />}
      </Route>
      <Route path="/members">
         {() => <ProtectedRoute component={Members} />}
      </Route>
      <Route path="/settings">
         {() => <ProtectedRoute component={Settings} />}
      </Route>
      
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  const { initMockData } = useInventoryStore();

  useEffect(() => {
    initMockData({
      gloves: glovesImg,
      drill: drillImg,
      xmas: xmasImg,
      camping: campingImg
    });
  }, [initMockData]);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;