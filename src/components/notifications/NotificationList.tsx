import React from 'react';
import { formatDistanceToNow } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Bell, Check, Trash2, Video, FileText, Info } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Notification } from '@/services/api.notification.service';
import { cn } from '@/lib/utils';

interface NotificationListProps {
    notifications: Notification[];
    isLoading: boolean;
    onMarkAsRead: (id: string) => void;
    onDelete: (id: string) => void;
    onMarkAllAsRead: () => void;
}

export const NotificationList: React.FC<NotificationListProps> = ({
    notifications,
    isLoading,
    onMarkAsRead,
    onDelete,
    onMarkAllAsRead,
}) => {
    if (isLoading) {
        return (
            <div className="p-4 text-center text-sm text-muted-foreground">
                Chargement des notifications...
            </div>
        );
    }

    if (notifications.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center p-8 text-center">
                <Bell className="h-12 w-12 text-muted-foreground/30 mb-3" />
                <p className="text-sm text-muted-foreground">
                    Aucune notification pour le moment
                </p>
            </div>
        );
    }

    const getIcon = (type: string) => {
        switch (type) {
            case 'App\\Notifications\\CourseEnrollment':
                return <Video className="h-4 w-4 text-blue-500" />;
            case 'App\\Notifications\\LessonCompleted':
                return <Check className="h-4 w-4 text-green-500" />;
            default:
                return <Info className="h-4 w-4 text-primary" />;
        }
    };

    return (
        <div className="w-full max-w-sm bg-background">
            <div className="flex items-center justify-between p-4 border-b">
                <h3 className="font-semibold">Notifications</h3>
                {notifications.some((n) => !n.read_at) && (
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={onMarkAllAsRead}
                        className="text-xs h-8"
                    >
                        Tout marquer comme lu
                    </Button>
                )}
            </div>
            <ScrollArea className="h-[400px]">
                <div className="flex flex-col">
                    {notifications.map((notification) => (
                        <div
                            key={notification.id}
                            className={cn(
                                "relative group flex gap-4 p-4 hover:bg-muted/50 transition-colors border-b last:border-0",
                                !notification.read_at && "bg-muted/20"
                            )}
                        >
                            <div className="mt-1">
                                {getIcon(notification.type)}
                            </div>
                            <div className="flex-1 space-y-1">
                                <p className={cn("text-sm leading-none", !notification.read_at && "font-medium")}>
                                    {notification.data.message || 'Nouvelle notification'}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                    {formatDistanceToNow(new Date(notification.created_at), {
                                        addSuffix: true,
                                        locale: fr,
                                    })}
                                </p>
                            </div>
                            <div className="opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
                                {!notification.read_at && (
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-6 w-6"
                                        onClick={() => onMarkAsRead(notification.id)}
                                        title="Marquer comme lu"
                                    >
                                        <Check className="h-3 w-3" />
                                    </Button>
                                )}
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-6 w-6 text-destructive hover:text-destructive"
                                    onClick={() => onDelete(notification.id)}
                                    title="Supprimer"
                                >
                                    <Trash2 className="h-3 w-3" />
                                </Button>
                            </div>
                        </div>
                    ))}
                </div>
            </ScrollArea>
        </div>
    );
};
