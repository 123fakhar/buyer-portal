"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Building2, Mail, Shield, Clock, Camera } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";

interface Profile {
  name: string | null;
  email: string;
  role: string;
  companyName: string | null;
  lastLoginAt: string | null;
}

export function ProfileContent() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");

  useEffect(() => {
    fetch("/api/buyer/profile")
      .then((r) => r.json())
      .then(setProfile);
  }, []);

  const initials = profile?.name?.split(" ").map((n) => n[0]).join("").toUpperCase() || "B";

  return (
    <div className="space-y-6 max-w-3xl">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-bold tracking-tight">Profile</h1>
        <p className="text-muted-foreground mt-1">Manage your account settings</p>
      </motion.div>

      <Card>
        <CardContent className="p-6">
          <div className="flex items-center gap-6">
            <Avatar className="h-20 w-20">
              <AvatarFallback className="bg-primary/20 text-primary text-2xl font-bold">{initials}</AvatarFallback>
            </Avatar>
            <div>
              <h2 className="text-xl font-bold">{profile?.name}</h2>
              <p className="text-muted-foreground">{profile?.email}</p>
              <Badge variant="info" className="mt-2">{profile?.role}</Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[
          { label: "Company Name", value: profile?.companyName, icon: Building2 },
          { label: "Email", value: profile?.email, icon: Mail },
          { label: "Role", value: profile?.role, icon: Shield },
          { label: "Last Login", value: profile?.lastLoginAt ? format(new Date(profile.lastLoginAt), "MMM dd, yyyy HH:mm") : "—", icon: Clock },
        ].map((item) => (
          <Card key={item.label}>
            <CardContent className="p-4 flex items-center gap-3">
              <item.icon className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-xs text-muted-foreground">{item.label}</p>
                <p className="font-medium">{item.value || "—"}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base">Change Password</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <Input type="password" placeholder="Current password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} />
          <Input type="password" placeholder="New password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
          <Button disabled>Update Password</Button>
        </CardContent>
      </Card>
    </div>
  );
}
