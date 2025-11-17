import { useParams, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Card, CardBody, CardHeader } from '../components/design-system/Card';
import { Badge } from '../components/design-system/Badge';
import { Button } from '../components/design-system/Button';
import { QuoteCard } from '../components/QuoteCard';
import { EmptyState } from '../components/design-system/EmptyState';
import { mockServices, mockQuotes, mockInsumoPacks } from '../data/mockData';
import { 
  MapPin, 
  Calendar, 
  User, 
  Tag,
  ArrowLeft,
  Package,
  FileText,
  AlertCircle,
  CheckCircle2
} from 'lucide-react';
import { toast } from 'sonner';

export function ServicioDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'cotizaciones' | 'insumos'>('cotizaciones');

  const service = mockServices.find(s => s.id === id);
  const quotes = mockQuotes.filter(q => q.serviceId === id);
  const insumoPacks = mockInsumoPacks.filter(p => p.serviceId === id);

  if (!service) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <EmptyState
          icon={AlertCircle}
          title="Servicio no encontrado"
          description="El servicio que buscas no existe o fue eliminado."
          action={
            <Button onClick={() => navigate('/servicios')}>
              Volver a Servicios
            </Button>
          }
        />
      </div>
    );
  }

  const statusLabels = {
    publicado: 'Publicado',
    en_evaluacion: 'En Evaluación',
    asignado: 'Asignado',
    completado: 'Completado',
    cancelado: 'Cancelado'
  };

  const categoryLabels: Record<string, string> = {
    jardineria: 'Jardinería',
    piscinas: 'Piscinas',
    limpieza: 'Limpieza',
    otros: 'Otros'
  };

  const handleSelectQuote = (quoteId: string) => {
    toast.success('Cotización seleccionada correctamente');
    // In real app, this would update the service status
  };

  const canQuote = user?.role === 'proveedor_servicio' && 
                   service.status === 'publicado' &&
                   !quotes.some(q => q.providerId === user.id);

  const canCreatePack = user?.role === 'proveedor_insumos' &&
                        service.status !== 'completado' &&
                        service.status !== 'cancelado';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Back Button */}
      <Button
        variant="ghost"
        onClick={() => navigate('/servicios')}
        className="mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Volver
      </Button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Service Info */}
          <Card>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-3">
                    <Badge variant={service.status}>
                      {statusLabels[service.status]}
                    </Badge>
                    <Badge variant="info">
                      {categoryLabels[service.category]}
                    </Badge>
                  </div>
                  <h1 className="mb-2">{service.title}</h1>
                  <p className="text-slate-600">{service.description}</p>
                </div>
              </div>
            </CardHeader>
            <CardBody>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="flex items-center gap-3 text-slate-600">
                  <MapPin className="w-5 h-5 text-blue-600" />
                  <div>
                    <p className="text-xs text-slate-500">Ubicación</p>
                    <p className="text-slate-900">{service.address}</p>
                    <p className="text-sm">{service.city}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 text-slate-600">
                  <Calendar className="w-5 h-5 text-emerald-600" />
                  <div>
                    <p className="text-xs text-slate-500">Fecha Preferida</p>
                    <p className="text-slate-900">
                      {new Date(service.preferredDate).toLocaleDateString('es-CL', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3 text-slate-600">
                  <User className="w-5 h-5 text-purple-600" />
                  <div>
                    <p className="text-xs text-slate-500">Solicitante</p>
                    <p className="text-slate-900">{service.solicitanteName}</p>
                  </div>
                </div>
              </div>
            </CardBody>
          </Card>

          {/* Insumos Requeridos */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Package className="w-5 h-5 text-blue-600" />
                <h2>Insumos Requeridos</h2>
              </div>
            </CardHeader>
            <CardBody>
              {service.insumos.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="border-b border-slate-200">
                      <tr className="text-left">
                        <th className="pb-3 text-slate-600">Nombre</th>
                        <th className="pb-3 text-slate-600">Cantidad</th>
                        <th className="pb-3 text-slate-600">Unidad</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {service.insumos.map((insumo) => (
                        <tr key={insumo.id}>
                          <td className="py-3 text-slate-900">{insumo.name}</td>
                          <td className="py-3 text-slate-600">{insumo.quantity}</td>
                          <td className="py-3 text-slate-600">{insumo.unit}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-slate-500 text-center py-4">No se requieren insumos específicos</p>
              )}
            </CardBody>
          </Card>

          {/* Tabs: Cotizaciones / Ofertas de Insumos */}
          <Card>
            <div className="border-b border-slate-200">
              <div className="flex">
                <button
                  className={`flex-1 px-6 py-4 transition-colors ${
                    activeTab === 'cotizaciones'
                      ? 'text-blue-600 border-b-2 border-blue-600'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                  onClick={() => setActiveTab('cotizaciones')}
                >
                  <div className="flex items-center justify-center gap-2">
                    <FileText className="w-4 h-4" />
                    Cotizaciones ({quotes.length})
                  </div>
                </button>
                <button
                  className={`flex-1 px-6 py-4 transition-colors ${
                    activeTab === 'insumos'
                      ? 'text-blue-600 border-b-2 border-blue-600'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                  onClick={() => setActiveTab('insumos')}
                >
                  <div className="flex items-center justify-center gap-2">
                    <Package className="w-4 h-4" />
                    Ofertas de Insumos ({insumoPacks.length})
                  </div>
                </button>
              </div>
            </div>

            <CardBody>
              {activeTab === 'cotizaciones' && (
                <div className="space-y-4">
                  {quotes.length > 0 ? (
                    <>
                      {quotes.map(quote => (
                        <QuoteCard
                          key={quote.id}
                          quote={quote}
                          onSelect={handleSelectQuote}
                          showActions={user?.id === service.solicitanteId && service.status === 'en_evaluacion'}
                        />
                      ))}
                      {user?.id === service.solicitanteId && quotes.length > 1 && (
                        <Button
                          variant="outline"
                          fullWidth
                          onClick={() => navigate(`/servicios/${id}/comparar`)}
                        >
                          Comparar Cotizaciones
                        </Button>
                      )}
                    </>
                  ) : (
                    <EmptyState
                      icon={FileText}
                      title="Sin cotizaciones"
                      description="Aún no hay cotizaciones para este servicio."
                    />
                  )}
                </div>
              )}

              {activeTab === 'insumos' && (
                <div className="space-y-4">
                  {insumoPacks.length > 0 ? (
                    insumoPacks.map(pack => (
                      <Card key={pack.id}>
                        <CardBody>
                          <div className="flex items-start justify-between mb-4">
                            <div>
                              <h4 className="text-slate-900 mb-1">{pack.name}</h4>
                              <p className="text-sm text-slate-500">Por {pack.providerName}</p>
                            </div>
                            <div className="text-right">
                              <p className="text-slate-500 text-sm">Total</p>
                              <p className="text-xl text-emerald-600">
                                ${pack.totalPrice.toLocaleString('es-CL')}
                              </p>
                            </div>
                          </div>

                          <div className="space-y-2">
                            {pack.items.map((item, idx) => (
                              <div key={idx} className="flex items-center justify-between text-sm p-2 bg-slate-50 rounded">
                                <span className="text-slate-900">{item.insumoName}</span>
                                <span className="text-slate-600">
                                  {item.quantity} × ${item.unitPrice.toLocaleString('es-CL')}
                                </span>
                              </div>
                            ))}
                          </div>
                        </CardBody>
                      </Card>
                    ))
                  ) : (
                    <EmptyState
                      icon={Package}
                      title="Sin ofertas de insumos"
                      description="Aún no hay packs de insumos ofrecidos para este servicio."
                    />
                  )}
                </div>
              )}
            </CardBody>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Actions */}
          <Card>
            <CardHeader>
              <h3>Acciones</h3>
            </CardHeader>
            <CardBody className="space-y-3">
              {canQuote && (
                <Button
                  fullWidth
                  onClick={() => navigate(`/servicios/${id}/cotizar`)}
                >
                  Enviar Cotización
                </Button>
              )}

              {canCreatePack && (
                <Button
                  fullWidth
                  variant="secondary"
                  onClick={() => navigate(`/servicios/${id}/pack`)}
                >
                  Crear Pack de Insumos
                </Button>
              )}

              {user?.id === service.solicitanteId && (
                <>
                  {service.status === 'publicado' && (
                    <Button
                      fullWidth
                      variant="outline"
                      onClick={() => toast.info('Función en desarrollo')}
                    >
                      Editar Servicio
                    </Button>
                  )}
                  <Button
                    fullWidth
                    variant="danger"
                    onClick={() => toast.info('Función en desarrollo')}
                  >
                    Cancelar Servicio
                  </Button>
                </>
              )}
            </CardBody>
          </Card>

          {/* Service Timeline */}
          <Card>
            <CardHeader>
              <h3>Estado del Servicio</h3>
            </CardHeader>
            <CardBody>
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center flex-shrink-0">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  </div>
                  <div className="flex-1">
                    <p className="text-slate-900">Publicado</p>
                    <p className="text-xs text-slate-500">
                      {new Date(service.createdAt).toLocaleDateString('es-CL')}
                    </p>
                  </div>
                </div>

                {quotes.length > 0 && (
                  <div className="flex items-start gap-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                      service.status === 'en_evaluacion' || service.status === 'asignado' || service.status === 'completado'
                        ? 'bg-emerald-100'
                        : 'bg-slate-100'
                    }`}>
                      <CheckCircle2 className={`w-4 h-4 ${
                        service.status === 'en_evaluacion' || service.status === 'asignado' || service.status === 'completado'
                          ? 'text-emerald-600'
                          : 'text-slate-400'
                      }`} />
                    </div>
                    <div className="flex-1">
                      <p className="text-slate-900">Cotizaciones Recibidas</p>
                      <p className="text-xs text-slate-500">{quotes.length} cotizaciones</p>
                    </div>
                  </div>
                )}

                {service.status === 'asignado' && (
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center flex-shrink-0">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    </div>
                    <div className="flex-1">
                      <p className="text-slate-900">Proveedor Asignado</p>
                      <p className="text-xs text-slate-500">En progreso</p>
                    </div>
                  </div>
                )}

                {service.status === 'completado' && (
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center flex-shrink-0">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    </div>
                    <div className="flex-1">
                      <p className="text-slate-900">Completado</p>
                      <p className="text-xs text-slate-500">Servicio finalizado</p>
                    </div>
                  </div>
                )}
              </div>
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  );
}
