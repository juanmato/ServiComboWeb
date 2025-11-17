import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ServiceCard } from '../components/ServiceCard';
import { Button } from '../components/design-system/Button';
import { Input } from '../components/design-system/Input';
import { Select } from '../components/design-system/Select';
import { EmptyState } from '../components/design-system/EmptyState';
import { mockServices } from '../data/mockData';
import { Plus, Search, Filter, Briefcase } from 'lucide-react';
import { Service } from '../types';

export function ServiciosList() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [cityFilter, setCityFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showFilters, setShowFilters] = useState(false);

  // Filter services based on user role
  const services = useMemo(() => {
    let filtered: Service[] = [];
    
    if (user?.role === 'solicitante') {
      // Solicitante sees only their own services
      filtered = mockServices.filter(s => s.solicitanteId === user.id);
    } else {
      // Providers see all published services
      filtered = mockServices;
    }

    // Apply search
    if (searchTerm) {
      filtered = filtered.filter(s => 
        s.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Apply filters
    if (categoryFilter !== 'all') {
      filtered = filtered.filter(s => s.category === categoryFilter);
    }

    if (cityFilter !== 'all') {
      filtered = filtered.filter(s => s.city === cityFilter);
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter(s => s.status === statusFilter);
    }

    return filtered;
  }, [searchTerm, categoryFilter, cityFilter, statusFilter, user]);

  const categories = [
    { value: 'all', label: 'Todas las categorías' },
    { value: 'jardineria', label: 'Jardinería' },
    { value: 'piscinas', label: 'Piscinas' },
    { value: 'limpieza', label: 'Limpieza' },
    { value: 'otros', label: 'Otros' }
  ];

  const cities = [
    { value: 'all', label: 'Todas las ciudades' },
    { value: 'Santiago', label: 'Santiago' },
    { value: 'Valparaíso', label: 'Valparaíso' },
    { value: 'Concepción', label: 'Concepción' }
  ];

  const statuses = [
    { value: 'all', label: 'Todos los estados' },
    { value: 'publicado', label: 'Publicado' },
    { value: 'en_evaluacion', label: 'En Evaluación' },
    { value: 'asignado', label: 'Asignado' },
    { value: 'completado', label: 'Completado' }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8 gap-4">
        <div>
          <h1 className="mb-2">
            {user?.role === 'solicitante' ? 'Mis Servicios' : 'Servicios Disponibles'}
          </h1>
          <p className="text-slate-600">
            {user?.role === 'solicitante' 
              ? 'Administra y da seguimiento a tus servicios publicados'
              : 'Encuentra servicios para cotizar'
            }
          </p>
        </div>
        {user?.role === 'solicitante' && (
          <Button onClick={() => navigate('/servicios/nuevo')}>
            <Plus className="w-4 h-4" />
            Publicar Servicio
          </Button>
        )}
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 mb-6">
        <div className="flex flex-col lg:flex-row gap-4">
          {/* Search */}
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="text"
                placeholder="Buscar servicios..."
                className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          {/* Filter Toggle */}
          <Button
            variant="outline"
            onClick={() => setShowFilters(!showFilters)}
            className="lg:hidden"
          >
            <Filter className="w-4 h-4" />
            Filtros
          </Button>
        </div>

        {/* Filters */}
        <div className={`grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4 ${showFilters ? 'block' : 'hidden lg:grid'}`}>
          <Select
            options={categories}
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          />
          <Select
            options={cities}
            value={cityFilter}
            onChange={(e) => setCityFilter(e.target.value)}
          />
          <Select
            options={statuses}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          />
        </div>

        {/* Active Filters Count */}
        {(searchTerm || categoryFilter !== 'all' || cityFilter !== 'all' || statusFilter !== 'all') && (
          <div className="mt-4 flex items-center justify-between">
            <p className="text-sm text-slate-600">
              {services.length} {services.length === 1 ? 'resultado' : 'resultados'} encontrado{services.length === 1 ? '' : 's'}
            </p>
            <button
              onClick={() => {
                setSearchTerm('');
                setCategoryFilter('all');
                setCityFilter('all');
                setStatusFilter('all');
              }}
              className="text-sm text-blue-600 hover:text-blue-700"
            >
              Limpiar filtros
            </button>
          </div>
        )}
      </div>

      {/* Services Grid */}
      {services.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map(service => (
            <ServiceCard key={service.id} service={service} />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Briefcase}
          title="No se encontraron servicios"
          description={
            user?.role === 'solicitante'
              ? 'Aún no has publicado ningún servicio. ¡Comienza publicando tu primer servicio!'
              : 'No hay servicios disponibles que coincidan con tus filtros.'
          }
          action={
            user?.role === 'solicitante' ? (
              <Button onClick={() => navigate('/servicios/nuevo')}>
                <Plus className="w-4 h-4" />
                Publicar Primer Servicio
              </Button>
            ) : undefined
          }
        />
      )}
    </div>
  );
}
