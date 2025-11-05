import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Header } from "@/components/Header";
import { ArrowLeft, Save } from "lucide-react";
import { z } from "zod";

const profileSchema = z.object({
  demat_bo: z.string().max(100, "Demat (BO) must be less than 100 characters").optional(),
  segments: z.string().max(200, "Segments must be less than 200 characters").optional(),
  pan_number: z.string().max(20, "PAN must be less than 20 characters").optional(),
  bank_name: z.string().max(100, "Bank name must be less than 100 characters").optional(),
  bank_details: z.string().max(500, "Bank details must be less than 500 characters").optional(),
});

export default function Profile() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [email, setEmail] = useState("");
  const [profile, setProfile] = useState({
    demat_bo: "",
    segments: "",
    pan_number: "",
    bank_name: "",
    bank_details: "",
  });

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    setIsLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      navigate("/auth");
      return;
    }

    setEmail(user.email || "");

    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("user_id", user.id)
      .maybeSingle();

    if (error) {
      toast({
        title: "Error",
        description: "Failed to load profile",
        variant: "destructive",
      });
    } else if (data) {
      setProfile({
        demat_bo: data.demat_bo || "",
        segments: data.segments || "",
        pan_number: data.pan_number || "",
        bank_name: data.bank_name || "",
        bank_details: data.bank_details || "",
      });
    }
    setIsLoading(false);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      profileSchema.parse(profile);
      setIsSaving(true);
      
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { error } = await supabase
        .from("profiles")
        .update(profile)
        .eq("user_id", user.id);

      if (error) {
        toast({
          title: "Error",
          description: error.message,
          variant: "destructive",
        });
      } else {
        toast({
          title: "Success",
          description: "Profile updated successfully!",
        });
      }
    } catch (error) {
      if (error instanceof z.ZodError) {
        toast({
          title: "Validation Error",
          description: error.errors[0].message,
          variant: "destructive",
        });
      }
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="container mx-auto px-4 py-8">
        <Button
          variant="ghost"
          onClick={() => navigate("/")}
          className="mb-4"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Dashboard
        </Button>

        <Card className="max-w-2xl">
          <CardHeader>
            <CardTitle>Profile Settings</CardTitle>
            <CardDescription>Manage your trading account information</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <p className="text-muted-foreground">Loading...</p>
            ) : (
              <form onSubmit={handleSave} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    disabled
                    className="bg-muted"
                  />
                  <p className="text-xs text-muted-foreground">Email cannot be changed</p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="demat_bo">Demat Account (BO)</Label>
                  <Input
                    id="demat_bo"
                    value={profile.demat_bo}
                    onChange={(e) => setProfile({ ...profile, demat_bo: e.target.value })}
                    placeholder="Enter your Demat BO ID"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="segments">Segments</Label>
                  <Input
                    id="segments"
                    value={profile.segments}
                    onChange={(e) => setProfile({ ...profile, segments: e.target.value })}
                    placeholder="e.g., Equity, F&O, Currency"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="pan_number">PAN Number</Label>
                  <Input
                    id="pan_number"
                    value={profile.pan_number}
                    onChange={(e) => setProfile({ ...profile, pan_number: e.target.value })}
                    placeholder="Enter your PAN number"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="bank_name">Bank Name</Label>
                  <Input
                    id="bank_name"
                    value={profile.bank_name}
                    onChange={(e) => setProfile({ ...profile, bank_name: e.target.value })}
                    placeholder="Enter your bank name"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="bank_details">Bank Details</Label>
                  <Input
                    id="bank_details"
                    value={profile.bank_details}
                    onChange={(e) => setProfile({ ...profile, bank_details: e.target.value })}
                    placeholder="Account number, IFSC, etc."
                  />
                </div>

                <Button type="submit" disabled={isSaving} className="w-full">
                  <Save className="w-4 h-4 mr-2" />
                  {isSaving ? "Saving..." : "Save Profile"}
                </Button>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
