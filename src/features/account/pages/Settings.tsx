import { useState, useEffect } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { DashboardSidebar } from "@/features/dashboard/components/DashboardSidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { userService, UpdateUserData } from "@/services/api.user.service";
import { Loader2, Save, User, Mail, Lock, BookOpen } from "lucide-react";
import { STORAGE_KEYS } from "@/config/constants";

const Settings = () => {
  const currentUser = useCurrentUser();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    email: "",
    password: "",
    password_confirmation: "",
    verses_per_session: 5,
  });

  // Initialize form with current user data
  useEffect(() => {
    if (currentUser) {
      setFormData({
        first_name: currentUser.firstName || "",
        last_name: currentUser.lastName || "",
        email: currentUser.email || "",
        password: "",
        password_confirmation: "",
        verses_per_session: currentUser.verses_per_session || 5,
      });
    }
  }, [currentUser]);

  // Update user mutation
  const updateMutation = useMutation({
    mutationFn: async (data: UpdateUserData) => {
      if (!currentUser?.id) {
        throw new Error("Utilisateur non connecté");
      }
      return userService.updateUser(Number(currentUser.id), data);
    },
    onSuccess: (response) => {
      if (response.data) {
        // Update localStorage
        const updatedUser = {
          id: String(response.data.id),
          email: response.data.email,
          firstName: response.data.first_name,
          lastName: response.data.last_name,
          role: response.data.role,
          avatar: response.data.avatar,
          verses_per_session: response.data.verses_per_session,
        };
        localStorage.setItem(STORAGE_KEYS.USER_DATA, JSON.stringify(updatedUser));

        // Dispatch custom event to update useCurrentUser hook
        window.dispatchEvent(new Event("user-data-updated"));

        // Invalidate queries
        queryClient.invalidateQueries({ queryKey: ["user"] });

        toast({
          title: "Succès",
          description: "Votre profil a été mis à jour avec succès.",
        });

        // Clear password fields
        setFormData((prev) => ({
          ...prev,
          password: "",
          password_confirmation: "",
        }));
      }
    },
    onError: (error: unknown) => {
      let errorMessage = "Erreur lors de la mise à jour";
      if (error && typeof error === "object") {
        if ("response" in error && error.response && typeof error.response === "object" && "data" in error.response) {
          const data = error.response.data;
          if (data && typeof data === "object" && "message" in data && typeof data.message === "string") {
            errorMessage = data.message;
          }
        } else if ("message" in error && typeof error.message === "string") {
          errorMessage = error.message;
        }
      }
      toast({
        title: "Erreur",
        description: errorMessage,
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Validation
    if (!formData.first_name.trim() || !formData.last_name.trim() || !formData.email.trim()) {
      toast({
        title: "Erreur",
        description: "Veuillez remplir tous les champs obligatoires.",
        variant: "destructive",
      });
      return;
    }

    if (formData.password && formData.password.length < 8) {
      toast({
        title: "Erreur",
        description: "Le mot de passe doit contenir au moins 8 caractères.",
        variant: "destructive",
      });
      return;
    }

    if (formData.password && formData.password !== formData.password_confirmation) {
      toast({
        title: "Erreur",
        description: "Les mots de passe ne correspondent pas.",
        variant: "destructive",
      });
      return;
    }

    // Prepare data
    const dataToSend: UpdateUserData = {
      first_name: formData.first_name.trim(),
      last_name: formData.last_name.trim(),
      email: formData.email.trim(),
      verses_per_session: formData.verses_per_session,
    };

    // Only include password if provided
    if (formData.password && formData.password.length > 0) {
      dataToSend.password = formData.password;
      dataToSend.password_confirmation = formData.password_confirmation;
    }

    updateMutation.mutate(dataToSend);
  };

  if (!currentUser) {
    return (
      <div className="flex min-h-screen bg-background">
        <DashboardSidebar
          role="student"
          userName="Utilisateur"
          userEmail=""
        />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <p className="text-muted-foreground">Veuillez vous connecter pour accéder aux paramètres.</p>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-background">
      <DashboardSidebar
        role={currentUser.role || "student"}
        userName={`${currentUser.firstName} ${currentUser.lastName}`}
        userEmail={currentUser.email || ""}
      />

      <main className="flex-1 overflow-auto">
        <header className="sticky top-0 z-10 bg-background/80 backdrop-blur-sm border-b border-border">
          <div className="flex items-center justify-between px-6 lg:px-8 h-14">
            <div className="pl-10 lg:pl-0">
              <h1 className="text-lg font-bold">Paramètres</h1>
            </div>
          </div>
        </header>

        <div className="p-4 lg:p-8 max-w-2xl">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Profile Section */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="w-5 h-5" />
                  Informations personnelles
                </CardTitle>
                <CardDescription>
                  Modifiez vos informations de compte
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="first_name">Prénom *</Label>
                  <Input
                    id="first_name"
                    value={formData.first_name}
                    onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
                    required
                    disabled={updateMutation.isPending}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="last_name">Nom *</Label>
                  <Input
                    id="last_name"
                    value={formData.last_name}
                    onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
                    required
                    disabled={updateMutation.isPending}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email" className="flex items-center gap-2">
                    <Mail className="w-4 h-4" />
                    Email *
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    required
                    disabled={updateMutation.isPending}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Learning Preferences Section */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BookOpen className="w-5 h-5" />
                  Préférences d'apprentissage
                </CardTitle>
                <CardDescription>
                  Personnalisez votre expérience d'apprentissage
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="verses_per_session">Nombre de versets par session (défaut)</Label>
                  <Input
                    id="verses_per_session"
                    type="number"
                    min={1}
                    max={100}
                    value={formData.verses_per_session}
                    onChange={(e) => setFormData({ ...formData, verses_per_session: parseInt(e.target.value) || 5 })}
                    disabled={updateMutation.isPending}
                  />
                  <p className="text-xs text-muted-foreground">
                    Définit combien de versets sont affichés ou appris par défaut lors d'une session.
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Security Section */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Lock className="w-5 h-5" />
                  Mot de passe
                </CardTitle>
                <CardDescription>
                  Laissez vide si vous ne souhaitez pas changer votre mot de passe
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="password">Nouveau mot de passe</Label>
                  <Input
                    id="password"
                    type="password"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    placeholder="Minimum 8 caractères"
                    minLength={8}
                    disabled={updateMutation.isPending}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password_confirmation">Confirmer le mot de passe</Label>
                  <Input
                    id="password_confirmation"
                    type="password"
                    value={formData.password_confirmation}
                    onChange={(e) => setFormData({ ...formData, password_confirmation: e.target.value })}
                    placeholder="Confirmez le nouveau mot de passe"
                    minLength={8}
                    disabled={updateMutation.isPending}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Submit Button */}
            <div className="flex justify-end">
              <Button
                type="submit"
                disabled={updateMutation.isPending}
                className="gap-2"
              >
                {updateMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Enregistrement...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    Enregistrer
                  </>
                )}
              </Button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
};

export default Settings;
