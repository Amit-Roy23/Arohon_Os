'use client';

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../../../lib/api-client';
import { IClient } from '@arohon/shared';
import { Card } from '../../../components/ui/Card';
import { Button } from '../../../components/ui/Button';
import { Badge } from '../../../components/ui/Badge';
import { Building2, Plus, Mail, Phone, Globe, FolderKanban } from 'lucide-react';

export default function ClientsPage() {
  const { data: clients = [], isLoading } = useQuery<any[]>({
    queryKey: ['clients'],
    queryFn: () => apiClient<any[]>('/clients'),
    refetchInterval: 20000,
    refetchOnWindowFocus: true,
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-100 tracking-tight">Client CRM & Accounts</h1>
          <p className="text-xs text-gray-400 mt-1">
            Active corporate accounts, contracts, contacts, and multi-service engagement history.
          </p>
        </div>

        <Button size="sm">
          <Plus className="w-3.5 h-3.5 mr-1.5" />
          Add Client
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {clients.map((client) => (
          <Card key={client.id} className="flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="w-9 h-9 rounded-lg bg-blue-600/10 border border-blue-500/20 text-blue-400 flex items-center justify-center font-bold text-sm">
                  <Building2 className="w-5 h-5" />
                </div>
                <Badge variant={client.isActive ? 'success' : 'default'}>
                  {client.isActive ? 'Active Client' : 'Inactive'}
                </Badge>
              </div>

              <h3 className="text-base font-semibold text-gray-100">{client.companyName || client.name}</h3>
              <p className="text-xs text-gray-400 mt-0.5">Contact: {client.name}</p>

              <div className="mt-4 pt-3 border-t border-gray-800/60 space-y-2 text-xs text-gray-300">
                <div className="flex items-center gap-2 text-gray-400">
                  <Mail className="w-3.5 h-3.5 text-gray-400" />
                  <span className="truncate">{client.email}</span>
                </div>
                {client.phone && (
                  <div className="flex items-center gap-2 text-gray-400">
                    <Phone className="w-3.5 h-3.5 text-gray-400" />
                    <span>{client.phone}</span>
                  </div>
                )}
                {client.website && (
                  <div className="flex items-center gap-2 text-gray-400">
                    <Globe className="w-3.5 h-3.5 text-gray-400" />
                    <span className="truncate text-blue-400">{client.website}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-gray-800/80 flex items-center justify-between text-xs text-gray-400">
              <span className="flex items-center gap-1.5">
                <FolderKanban className="w-3.5 h-3.5 text-gray-400" />
                <span>{client._count?.projects || 0} Projects</span>
              </span>
              <span>{client._count?.contacts || 0} Contacts</span>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
