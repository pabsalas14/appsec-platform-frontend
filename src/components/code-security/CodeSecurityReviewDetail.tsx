'use client';

import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Download, FileText, Clock, AlertTriangle, FileJson, FileType } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

import {
  useCodeSecurityReview,
  useReviewFindings,
  useReviewEvents,
  useReviewProgress,
  useReviewReport,
} from '@/hooks/useCodeSecurityReviews';
import { CodeSecurityFindingsTable } from './CodeSecurityFindingsTable';
import { ForensicTimeline } from './ForensicTimeline';
import { ExecutiveReportViewer } from './ExecutiveReportViewer';
import { RiskScoreGauge } from './RiskScoreGauge';
import { downloadScrExport } from '@/lib/scr-export';

interface CodeSecurityReviewDetailProps {
  reviewId: string;
}

export function CodeSecurityReviewDetail({ reviewId }: CodeSecurityReviewDetailProps) {
  const [activeTab, setActiveTab] = useState('findings');

  const { data: review, isLoading: reviewLoading } = useCodeSecurityReview(reviewId);
  const { data: progress } = useReviewProgress(reviewId);
  const { data: findings } = useReviewFindings(reviewId);
  const { data: events } = useReviewEvents(reviewId);
  const { data: report } = useReviewReport(reviewId);

  if (reviewLoading || !review) {
    return <div className="p-6">Loading review...</div>;
  }

  const showProgress = review.estado === 'PENDING' || review.estado === 'ANALYZING';
  const currentProgress = Math.min(
    100,
    review.estado === 'PENDING'
      ? Math.max(progress?.progreso ?? review.progreso ?? 0, 4)
      : (progress?.progreso ?? review.progreso ?? 0),
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'COMPLETED': return 'bg-green-100 text-green-800';
      case 'ANALYZING': return 'bg-blue-100 text-blue-800';
      case 'FAILED': return 'bg-red-100 text-red-800';
      case 'PENDING': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getSeverityCounts = () => {
    if (!findings) return { critico: 0, alto: 0, medio: 0, bajo: 0 };
    return findings.reduce(
      (acc, finding) => {
        acc[finding.severidad.toLowerCase() as keyof typeof acc]++;
        return acc;
      },
      { critico: 0, alto: 0, medio: 0, bajo: 0 }
    );
  };

  const severityCounts = getSeverityCounts();
  const totalFindings = findings?.length || 0;
  const forensicEvents = events?.length || 0;
  const highImpactFindings = severityCounts.critico + severityCounts.alto;
  const highImpactRatio = totalFindings > 0 ? Math.round((highImpactFindings / totalFindings) * 100) : 0;
  const findingsPerEvent = forensicEvents > 0 ? (totalFindings / forensicEvents).toFixed(1) : 'N/A';

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">{review.titulo}</h1>
          <p className="text-sm text-muted-foreground">
            Code Security Review • {review.url_repositorio}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge className={getStatusColor(review.estado)}>
            {review.estado}
          </Badge>
          {report?.puntuacion_riesgo_global && (
            <div className="flex items-center gap-1">
              <AlertTriangle className="h-4 w-4" />
              <span className="font-medium">Risk: {report.puntuacion_riesgo_global}/100</span>
            </div>
          )}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm">
                <Download className="h-4 w-4 mr-2" />
                Exportar
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => void downloadScrExport(reviewId, 'json')}>
                <FileJson className="h-4 w-4 mr-2" />
                Export JSON
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => void downloadScrExport(reviewId, 'pdf')}>
                <FileType className="h-4 w-4 mr-2" />
                Export PDF
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Progress Bar */}
      {showProgress && (
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="flex-1">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">
                    {review.estado === 'PENDING' ? 'Escaneo en cola' : 'Análisis en curso'}
                  </span>
                  <span className="text-sm text-muted-foreground">{currentProgress}%</span>
                </div>
                <Progress value={currentProgress} className="h-2" />
              </div>
              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                <Clock className="h-4 w-4" />
                {review.estado === 'PENDING'
                  ? progress?.actividad || 'En cola para análisis…'
                  : progress?.actividad || progress?.agente_actual || 'Procesando…'}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Findings</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{findings?.length || 0}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Critical</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{severityCounts.critico}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">High</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">{severityCounts.alto}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Forensic Events</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{events?.length || 0}</div>
          </CardContent>
        </Card>
      </div>

      {/* Risk Score */}
      {report?.puntuacion_riesgo_global && (
        <Card>
          <CardHeader>
            <CardTitle>Evaluación de Riesgo</CardTitle>
            <p className="text-sm text-muted-foreground">Puntuación global del escaneo</p>
          </CardHeader>
          <CardContent>
            <div className="grid gap-6 lg:grid-cols-[320px,1fr]">
              <div className="flex items-center justify-center rounded-lg border border-border/60 bg-muted/10 p-4">
                <RiskScoreGauge
                  score={report.puntuacion_riesgo_global}
                  size="xl"
                  withCard={false}
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <Card className="border-red-500/30 bg-red-500/5">
                  <CardContent className="pt-6">
                    <div className="text-2xl font-bold text-red-500">{highImpactFindings}</div>
                    <p className="text-sm text-muted-foreground">Hallazgos de alto impacto</p>
                    <p className="text-xs text-muted-foreground mt-1">Crítico + Alto</p>
                  </CardContent>
                </Card>
                <Card className="border-orange-500/30 bg-orange-500/5">
                  <CardContent className="pt-6">
                    <div className="text-2xl font-bold text-orange-500">{highImpactRatio}%</div>
                    <p className="text-sm text-muted-foreground">Concentración de riesgo</p>
                    <p className="text-xs text-muted-foreground mt-1">Sobre total de hallazgos</p>
                  </CardContent>
                </Card>
                <Card className="border-blue-500/30 bg-blue-500/5">
                  <CardContent className="pt-6">
                    <div className="text-2xl font-bold text-blue-500">{forensicEvents}</div>
                    <p className="text-sm text-muted-foreground">Eventos forenses</p>
                    <p className="text-xs text-muted-foreground mt-1">Timeline generado</p>
                  </CardContent>
                </Card>
                <Card className="border-violet-500/30 bg-violet-500/5">
                  <CardContent className="pt-6">
                    <div className="text-2xl font-bold text-violet-500">{findingsPerEvent}</div>
                    <p className="text-sm text-muted-foreground">Hallazgos por evento</p>
                    <p className="text-xs text-muted-foreground mt-1">Densidad de señales</p>
                  </CardContent>
                </Card>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="findings" className="flex items-center gap-2">
            <FileText className="h-4 w-4" />
            Findings ({findings?.length || 0})
          </TabsTrigger>
          <TabsTrigger value="timeline" className="flex items-center gap-2">
            <Clock className="h-4 w-4" />
            Timeline ({events?.length || 0})
          </TabsTrigger>
          <TabsTrigger value="report" disabled={!report}>
            <AlertTriangle className="h-4 w-4 mr-2" />
            Executive Report
          </TabsTrigger>
        </TabsList>

        <TabsContent value="findings" className="mt-6">
          <CodeSecurityFindingsTable
            findings={findings || []}
            reviewId={reviewId}
            reviewTitulo={review.titulo}
            repoUrl={review.url_repositorio}
          />
        </TabsContent>

        <TabsContent value="timeline" className="mt-6">
          <ForensicTimeline events={events || []} />
        </TabsContent>

        <TabsContent value="report" className="mt-6">
          {report ? (
            <ExecutiveReportViewer report={report} />
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              Report not available yet. Analysis must be completed first.
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}