import { Quote } from '../types';
import { Card, CardBody } from './design-system/Card';
import { Button } from './design-system/Button';
import { Star, Clock, DollarSign } from 'lucide-react';

interface QuoteCardProps {
  quote: Quote;
  onSelect?: (quoteId: string) => void;
  showActions?: boolean;
}

export function QuoteCard({ quote, onSelect, showActions = false }: QuoteCardProps) {
  return (
    <Card>
      <CardBody>
        <div className="flex items-start justify-between mb-4">
          <div>
            <h4 className="text-slate-900 mb-1">{quote.providerName}</h4>
            <div className="flex items-center gap-1 text-sm text-amber-600">
              <Star className="w-4 h-4 fill-current" />
              <span>{quote.providerRating}</span>
            </div>
          </div>
          {showActions && quote.status === 'pendiente' && (
            <Button size="sm" onClick={() => onSelect?.(quote.id)}>
              Seleccionar
            </Button>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="flex items-center gap-2 text-slate-600">
            <DollarSign className="w-5 h-5 text-emerald-600" />
            <div>
              <p className="text-xs text-slate-500">Precio</p>
              <p className="text-slate-900">
                ${quote.price.toLocaleString('es-CL')}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-slate-600">
            <Clock className="w-5 h-5 text-blue-600" />
            <div>
              <p className="text-xs text-slate-500">Plazo</p>
              <p className="text-slate-900">
                {quote.deadline} {quote.deadline === 1 ? 'día' : 'días'}
              </p>
            </div>
          </div>
        </div>

        <div className="p-3 bg-slate-50 rounded-lg">
          <p className="text-sm text-slate-600">{quote.details}</p>
        </div>

        <p className="text-xs text-slate-400 mt-3">
          Enviada el {new Date(quote.createdAt).toLocaleDateString('es-CL')}
        </p>
      </CardBody>
    </Card>
  );
}
