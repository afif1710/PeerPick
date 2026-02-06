import React, { useState } from 'react';
import { Navigate, Link } from 'react-router-dom';
import { 
  Users, FileText, Flag, Hash, Settings, Activity,
  Search, CheckCircle, XCircle, Ban, Eye, EyeOff, 
  Trash2, RotateCcw, ChevronRight, TrendingUp
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { useAuthStore } from '@/store';
import { useToast } from '@/hooks/use-toast';
import { 
  useAdminUsers, useAdminReports, usePendingNiches, 
  useAuditLogs, useAnalyticsSummary 
} from '@/hooks/useApi';
import { formatDistanceToNow } from 'date-fns';

const AdminPage: React.FC = () => {
  const { isAdmin, isAuthenticated } = useAuthStore();
  const { toast } = useToast();
  const [userSearch, setUserSearch] = useState('');

  const { data: usersData } = useAdminUsers();
  const { data: reportsData } = useAdminReports();
  const { data: pendingNichesData } = usePendingNiches();
  const { data: auditLogsData } = useAuditLogs();
  const { data: analytics } = useAnalyticsSummary();

  // Redirect non-admins
  if (!isAuthenticated || !isAdmin) {
    return <Navigate to="/" replace />;
  }

  const users = usersData?.data || [];
  const reports = reportsData?.data || [];
  const pendingNiches = pendingNichesData?.data || [];
  const auditLogs = auditLogsData?.data || [];

  const filteredUsers = users.filter(u => 
    u.name.toLowerCase().includes(userSearch.toLowerCase()) ||
    u.email.toLowerCase().includes(userSearch.toLowerCase())
  );

  const handleUserAction = (action: string, userId: string) => {
    toast({
      title: `User ${action}`,
      description: `Action "${action}" performed on user ${userId}`,
    });
  };

  const handleReportAction = (action: string, reportId: string) => {
    toast({
      title: `Report ${action}`,
      description: `Report ${reportId} has been ${action}`,
    });
  };

  const handleNicheAction = (action: string, nicheId: string) => {
    toast({
      title: `Niche ${action}`,
      description: `Niche ${nicheId} has been ${action}`,
    });
  };

  return (
    <main className="container py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">Admin Dashboard</h1>
          <p className="text-muted-foreground">Manage users, content, and platform settings</p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics?.usersCount || 0}</div>
            <p className="text-xs text-muted-foreground">
              {analytics?.activeUsersToday || 0} active today
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Reviews</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics?.reviewsCount || 0}</div>
            <p className="text-xs text-muted-foreground">
              <TrendingUp className="inline w-3 h-3 mr-1 text-green-500" />
              +12% this week
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Pending Reports</CardTitle>
            <Flag className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics?.reportsCount || 0}</div>
            <p className="text-xs text-muted-foreground">Requires attention</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Active Niches</CardTitle>
            <Hash className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics?.nichesCount || 0}</div>
            <p className="text-xs text-muted-foreground">
              {pendingNiches.length} pending approval
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Tabs */}
      <Tabs defaultValue="users">
        <TabsList className="mb-6">
          <TabsTrigger value="users">
            <Users className="w-4 h-4 mr-2" />
            Users
          </TabsTrigger>
          <TabsTrigger value="reports">
            <Flag className="w-4 h-4 mr-2" />
            Reports ({reports.filter(r => r.status === 'pending').length})
          </TabsTrigger>
          <TabsTrigger value="niches">
            <Hash className="w-4 h-4 mr-2" />
            Pending Niches ({pendingNiches.length})
          </TabsTrigger>
          <TabsTrigger value="audit">
            <Activity className="w-4 h-4 mr-2" />
            Audit Log
          </TabsTrigger>
          <TabsTrigger value="settings">
            <Settings className="w-4 h-4 mr-2" />
            Settings
          </TabsTrigger>
        </TabsList>

        {/* Users Tab */}
        <TabsContent value="users">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>User Management</CardTitle>
                <div className="relative w-64">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search users..."
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>User</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Reviews</TableHead>
                    <TableHead>Joined</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredUsers.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar className="w-8 h-8">
                            <AvatarImage src={user.avatar} />
                            <AvatarFallback>{user.name[0]}</AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium">{user.name}</p>
                            <p className="text-xs text-muted-foreground">{user.email}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="capitalize">
                          {user.role}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {user.banned ? (
                          <Badge variant="destructive">Banned</Badge>
                        ) : user.verified ? (
                          <Badge className="bg-green-500/90">Verified</Badge>
                        ) : (
                          <Badge variant="secondary">Unverified</Badge>
                        )}
                      </TableCell>
                      <TableCell>{user.reviewCount}</TableCell>
                      <TableCell className="text-muted-foreground text-sm">
                        {formatDistanceToNow(new Date(user.createdAt), { addSuffix: true })}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          {!user.verified && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleUserAction('verified', user.id)}
                            >
                              <CheckCircle className="w-4 h-4" />
                            </Button>
                          )}
                          {!user.banned ? (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleUserAction('banned', user.id)}
                            >
                              <Ban className="w-4 h-4" />
                            </Button>
                          ) : (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleUserAction('unbanned', user.id)}
                            >
                              <RotateCcw className="w-4 h-4" />
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Reports Tab */}
        <TabsContent value="reports">
          <Card>
            <CardHeader>
              <CardTitle>Moderation Queue</CardTitle>
            </CardHeader>
            <CardContent>
              {reports.length > 0 ? (
                <div className="space-y-4">
                  {reports.map((report) => (
                    <div
                      key={report.id}
                      className="flex items-start justify-between p-4 border border-border rounded-lg"
                    >
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <Badge variant="outline" className="capitalize">
                            {report.targetType}
                          </Badge>
                          <Badge
                            variant={report.status === 'pending' ? 'default' : 'secondary'}
                            className="capitalize"
                          >
                            {report.status}
                          </Badge>
                        </div>
                        <p className="font-medium mb-1">{report.reason}</p>
                        {report.details && (
                          <p className="text-sm text-muted-foreground mb-2">{report.details}</p>
                        )}
                        <p className="text-xs text-muted-foreground">
                          Reported by {report.reporter.name} •{' '}
                          {formatDistanceToNow(new Date(report.createdAt), { addSuffix: true })}
                        </p>
                      </div>
                      {report.status === 'pending' && (
                        <div className="flex gap-2 ml-4">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleReportAction('hidden', report.id)}
                          >
                            <EyeOff className="w-4 h-4 mr-1" />
                            Hide
                          </Button>
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => handleReportAction('deleted', report.id)}
                          >
                            <Trash2 className="w-4 h-4 mr-1" />
                            Delete
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleReportAction('dismissed', report.id)}
                          >
                            <XCircle className="w-4 h-4 mr-1" />
                            Dismiss
                          </Button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  No pending reports
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Pending Niches Tab */}
        <TabsContent value="niches">
          <Card>
            <CardHeader>
              <CardTitle>Pending Niche Approvals</CardTitle>
            </CardHeader>
            <CardContent>
              {pendingNiches.length > 0 ? (
                <div className="space-y-4">
                  {pendingNiches.map((niche) => (
                    <div
                      key={niche.id}
                      className="flex items-center justify-between p-4 border border-border rounded-lg"
                    >
                      <div>
                        <p className="font-medium">{niche.name}</p>
                        <p className="text-sm text-muted-foreground">{niche.description}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          Suggested {formatDistanceToNow(new Date(niche.createdAt), { addSuffix: true })}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="default"
                          size="sm"
                          onClick={() => handleNicheAction('approved', niche.id)}
                        >
                          <CheckCircle className="w-4 h-4 mr-1" />
                          Approve
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleNicheAction('rejected', niche.id)}
                        >
                          <XCircle className="w-4 h-4 mr-1" />
                          Reject
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  No pending niche suggestions
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Audit Log Tab */}
        <TabsContent value="audit">
          <Card>
            <CardHeader>
              <CardTitle>Audit Log</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {auditLogs.map((log) => (
                  <div
                    key={log.id}
                    className="flex items-start gap-4 p-4 border border-border rounded-lg"
                  >
                    <Avatar className="w-8 h-8">
                      <AvatarImage src={log.user.avatar} />
                      <AvatarFallback>{log.user.name[0]}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <p className="text-sm">
                        <span className="font-medium">{log.user.name}</span>
                        {' performed '}
                        <Badge variant="outline" className="mx-1">
                          {log.action}
                        </Badge>
                        {' on '}
                        <span className="text-muted-foreground">{log.targetType}</span>
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {formatDistanceToNow(new Date(log.createdAt), { addSuffix: true })}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Settings Tab */}
        <TabsContent value="settings">
          <Card>
            <CardHeader>
              <CardTitle>System Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4 max-w-md">
                <div>
                  <label className="text-sm font-medium">Report Threshold</label>
                  <p className="text-xs text-muted-foreground mb-2">
                    Number of reports before auto-hiding content
                  </p>
                  <Input type="number" defaultValue={5} />
                </div>
                <div>
                  <label className="text-sm font-medium">Max Images per Review</label>
                  <p className="text-xs text-muted-foreground mb-2">
                    Maximum number of images allowed per review
                  </p>
                  <Input type="number" defaultValue={6} />
                </div>
                <div>
                  <label className="text-sm font-medium">Edit Window (minutes)</label>
                  <p className="text-xs text-muted-foreground mb-2">
                    Time allowed for editing after posting
                  </p>
                  <Input type="number" defaultValue={30} />
                </div>
                <Button className="w-fit">Save Settings</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </main>
  );
};

export default AdminPage;
