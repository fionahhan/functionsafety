import { useState } from 'react';
import {
  asilRequirements,
  designDimensions,
  pitfalls,
  chipProfiles,
  egasLevels,
  egasNotes,
  voltageMonitorGuides,
  architectureChecklist,
  type AsilLevel,
  type DesignDimension,
  type ChipProfile,
  type EgasLevel,
  type VoltageMonitorGuide,
  type ChecklistCategory,
} from './data/safetyData';

type TabKey = 'mechanisms' | 'chips' | 'egas' | 'checklist' | 'pitfalls';

function App() {
  const [selectedAsil, setSelectedAsil] = useState<AsilLevel>('D');
  const [expandedDim, setExpandedDim] = useState<string | null>(null);
  const [expandedMech, setExpandedMech] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<TabKey>('mechanisms');
  const [expandedChip, setExpandedChip] = useState<string | null>(null);
  const [expandedEgas, setExpandedEgas] = useState<number | null>(null);
  const [expandedVoltage, setExpandedVoltage] = useState<string | null>(null);
  const [checklistState, setChecklistState] = useState<Record<string, boolean>>({});

  const currentAsilReq = asilRequirements.find(r => r.asil === selectedAsil)!;
  const asilLevels: AsilLevel[] = ['QM', 'A', 'B', 'C', 'D'];

  const isRecommended = (dim: DesignDimension, mechIndex: number) => {
    const asilIndex = asilLevels.indexOf(selectedAsil);
    const mech = dim.mechanisms[mechIndex];
    if (asilIndex <= 1) return mech.diagnosticCoverage === 'Low' || mech.diagnosticCoverage === 'Medium';
    if (asilIndex === 2) return true;
    if (asilIndex === 3) return mech.diagnosticCoverage !== 'Low';
    return true;
  };

  const toggleDim = (id: string) => {
    setExpandedDim(expandedDim === id ? null : id);
    setExpandedMech(null);
  };

  const toggleMech = (id: string) => {
    setExpandedMech(expandedMech === id ? null : id);
  };

  const dcBadgeClass = (dc: string) => {
    switch (dc) {
      case 'Low': return 'dc-badge low';
      case 'Medium': return 'dc-badge medium';
      case 'High': return 'dc-badge high';
      default: return 'dc-badge';
    }
  };

  const dcLabel = (dc: string) => {
    switch (dc) {
      case 'Low': return 'Low ~60%';
      case 'Medium': return 'Medium ~90%';
      case 'High': return 'High ~99%';
      default: return dc;
    }
  };

  const chipBadgeClass = (dc: string) => {
    switch (dc) {
      case 'Low': return 'px-1.5 py-0.5 rounded text-[10px] font-medium bg-yellow-100 text-yellow-700';
      case 'Medium': return 'px-1.5 py-0.5 rounded text-[10px] font-medium bg-orange-100 text-orange-700';
      case 'High': return 'px-1.5 py-0.5 rounded text-[10px] font-medium bg-green-100 text-green-700';
      default: return 'px-1.5 py-0.5 rounded text-[10px] font-medium bg-gray-100 text-gray-600';
    }
  };

  const tabs: { key: TabKey; label: string }[] = [
    { key: 'mechanisms', label: '安全机制' },
    { key: 'chips', label: '芯片档案' },
    { key: 'egas', label: 'EGAS & 电源' },
    { key: 'checklist', label: '架构检查' },
    { key: 'pitfalls', label: '避坑指南' },
  ];

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg)' }}>
      {/* 顶部导航 */}
      <header className="sticky top-0 z-50 border-b" style={{ background: 'white', borderColor: 'var(--border)' }}>
        <div className="max-w-6xl mx-auto px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="font-bold text-lg tracking-tight" style={{ color: 'var(--text)' }}>
              SafetyHW
            </div>
            <div className="text-[10px] text-gray-400 uppercase tracking-widest">
              ISO 26262 硬件设计手册
            </div>
          </div>

          {/* ASIL 选择器 */}
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] text-gray-400 uppercase tracking-wider mr-1">ASIL</span>
            {asilLevels.map(asil => (
              <button
                key={asil}
                onClick={() => setSelectedAsil(asil)}
                className={`asil-tag ${selectedAsil === asil ? 'active' : ''}`}
              >
                {asil}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-6">
        {/* ASIL 概览区 */}
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-[10px] text-gray-400 uppercase tracking-widest">当前 ASIL 要求</span>
            <span className="px-2 py-0.5 rounded text-xs font-bold text-white" style={{ background: '#1a1a1a' }}>
              {selectedAsil}
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <div className="bg-white border rounded-md p-4" style={{ borderColor: 'var(--border)' }}>
              <div className="text-[10px] text-gray-400 uppercase tracking-wider mb-1">SPFM 目标</div>
              <div className="text-xl font-bold" style={{ color: '#1a1a1a' }}>{currentAsilReq.spfmTarget}</div>
              <div className="text-[10px] text-gray-400 mt-1">单点故障度量</div>
            </div>
            <div className="bg-white border rounded-md p-4" style={{ borderColor: 'var(--border)' }}>
              <div className="text-[10px] text-gray-400 uppercase tracking-wider mb-1">LFM 目标</div>
              <div className="text-xl font-bold" style={{ color: '#1a1a1a' }}>{currentAsilReq.lfmTarget}</div>
              <div className="text-[10px] text-gray-400 mt-1">潜伏故障度量</div>
            </div>
            <div className="bg-white border rounded-md p-4" style={{ borderColor: 'var(--border)' }}>
              <div className="text-[10px] text-gray-400 uppercase tracking-wider mb-1">PMHF 目标</div>
              <div className="text-xl font-bold" style={{ color: '#1a1a1a' }}>{currentAsilReq.pmhfTarget}</div>
              <div className="text-[10px] text-gray-400 mt-1">随机硬件失效概率</div>
            </div>
            <div className="bg-white border rounded-md p-4" style={{ borderColor: 'var(--border)' }}>
              <div className="text-[10px] text-gray-400 uppercase tracking-wider mb-1">说明</div>
              <div className="text-xs text-gray-600 leading-relaxed">{currentAsilReq.description}</div>
            </div>
          </div>
        </div>

        {/* 标签页导航 */}
        <div className="flex items-center gap-1 mb-4 border-b pb-1" style={{ borderColor: 'var(--border)' }}>
          {tabs.map(tab => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`px-3 py-1.5 rounded-t text-xs font-medium transition-colors ${
                activeTab === tab.key
                  ? 'text-gray-900 border-b-2 border-gray-900'
                  : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* ============ 安全机制标签 ============ */}
        {activeTab === 'mechanisms' && (
          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="text-[10px] text-gray-400 uppercase tracking-widest">设计维度与安全机制</span>
              <span className="text-[10px] text-gray-400">{designDimensions.length} 个维度 · 点击展开详情</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 mb-8">
              {designDimensions.map(dim => {
                const isExpanded = expandedDim === dim.id;
                const recommendedCount = dim.mechanisms.filter((_, i) => isRecommended(dim, i)).length;

                return (
                  <div key={dim.id} className="dim-card">
                    <div
                      className="px-4 py-3 cursor-pointer flex items-center justify-between"
                      onClick={() => toggleDim(dim.id)}
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="w-1 h-8 rounded-full" style={{ background: dim.color }} />
                        <div>
                          <div className="font-semibold text-sm">{dim.name}</div>
                          <div className="text-[10px] text-gray-400">{dim.description}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] text-gray-400">
                          {recommendedCount}/{dim.mechanisms.length} 推荐
                        </span>
                        <svg
                          className={`w-4 h-4 text-gray-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                          fill="none" viewBox="0 0 24 24" stroke="currentColor"
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="border-t" style={{ borderColor: 'var(--border-light)' }}>
                        {dim.mechanisms.map((mech, idx) => {
                          const rec = isRecommended(dim, idx);
                          const isMechExpanded = expandedMech === mech.id;

                          return (
                            <div
                              key={mech.id}
                              className={`mechanism-row px-4 py-2.5 ${!rec ? 'opacity-40' : ''}`}
                            >
                              <div
                                className="flex items-start justify-between cursor-pointer gap-2"
                                onClick={() => toggleMech(mech.id)}
                              >
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center gap-2 mb-0.5">
                                    <span className="text-sm font-medium truncate">{mech.name}</span>
                                    <span className={dcBadgeClass(mech.diagnosticCoverage)}>
                                      {dcLabel(mech.diagnosticCoverage)}
                                    </span>
                                    {!rec && (
                                      <span className="text-[9px] text-gray-400">（当前 ASIL 不推荐）</span>
                                    )}
                                  </div>
                                  <div className="text-[10px] text-gray-400 italic truncate">{mech.nameEn}</div>
                                </div>
                                <svg
                                  className={`w-3.5 h-3.5 text-gray-400 mt-1 transition-transform flex-shrink-0 ${isMechExpanded ? 'rotate-180' : ''}`}
                                  fill="none" viewBox="0 0 24 24" stroke="currentColor"
                                >
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                </svg>
                              </div>

                              {isMechExpanded && (
                                <div className="mt-2 pt-2 border-t" style={{ borderColor: 'var(--border-light)' }}>
                                  <div className="text-xs text-gray-600 leading-relaxed mb-2">
                                    {mech.description}
                                  </div>
                                  <div className="mb-2">
                                    <div className="text-[10px] text-gray-400 uppercase tracking-wider mb-1">实现建议</div>
                                    <div className="text-xs text-gray-700 leading-relaxed">{mech.implementation}</div>
                                  </div>
                                  {mech.chipExamples && mech.chipExamples.length > 0 && (
                                    <div className="mb-2">
                                      <div className="text-[10px] text-gray-400 uppercase tracking-wider mb-1">推荐芯片</div>
                                      <div className="flex flex-wrap gap-1">
                                        {mech.chipExamples.map(chip => (
                                          <span key={chip} className="px-1.5 py-0.5 rounded text-[10px] bg-gray-100 text-gray-600">
                                            {chip}
                                          </span>
                                        ))}
                                      </div>
                                    </div>
                                  )}
                                  <div>
                                    <span className="ref-tag">{mech.standardRef}</span>
                                  </div>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ============ 芯片档案标签 ============ */}
        {activeTab === 'chips' && (
          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="text-[10px] text-gray-400 uppercase tracking-widest">典型安全芯片诊断机制</span>
              <span className="text-[10px] text-gray-400">{chipProfiles.length} 颗芯片 · 基于公开资料整理</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-6">
              {chipProfiles.map((chip: ChipProfile) => {
                const isExpanded = expandedChip === chip.id;
                return (
                  <div key={chip.id} className="dim-card">
                    <div
                      className="px-4 py-3 cursor-pointer flex items-center justify-between"
                      onClick={() => setExpandedChip(isExpanded ? null : chip.id)}
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="w-1 h-8 rounded-full" style={{ background: '#4338ca' }} />
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-sm">{chip.vendor} {chip.name}</span>
                            <span className="px-1.5 py-0.5 rounded text-[10px] bg-indigo-50 text-indigo-700">{chip.category}</span>
                          </div>
                          <div className="text-[10px] text-gray-400">{chip.asilSupport}</div>
                        </div>
                      </div>
                      <svg
                        className={`w-4 h-4 text-gray-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                        fill="none" viewBox="0 0 24 24" stroke="currentColor"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </div>

                    {isExpanded && (
                      <div className="border-t px-4 py-3 space-y-3" style={{ borderColor: 'var(--border-light)' }}>
                        <div className="text-xs text-gray-600 leading-relaxed">{chip.description}</div>

                        <div>
                          <div className="text-[10px] text-gray-400 uppercase tracking-wider mb-1.5">关键特性</div>
                          <div className="flex flex-wrap gap-1">
                            {chip.keyFeatures.map((f, i) => (
                              <span key={i} className="px-1.5 py-0.5 rounded text-[10px] bg-gray-50 text-gray-600 border">
                                {f}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div>
                          <div className="text-[10px] text-gray-400 uppercase tracking-wider mb-1.5">安全机制</div>
                          <div className="space-y-1.5">
                            {chip.safetyMechanisms.map((sm, i) => (
                              <div key={i} className="flex items-start gap-2 bg-gray-50 rounded p-2">
                                <span className={chipBadgeClass(sm.dc)}>{sm.dc}</span>
                                <div className="flex-1">
                                  <div className="text-xs font-medium text-gray-700">{sm.name}</div>
                                  <div className="text-[10px] text-gray-500 leading-relaxed mt-0.5">{sm.description}</div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        {chip.voltageRails && (
                          <div>
                            <div className="text-[10px] text-gray-400 uppercase tracking-wider mb-1.5">电源轨</div>
                            <div className="space-y-0.5">
                              {chip.voltageRails.map((rail, i) => (
                                <div key={i} className="text-xs text-gray-600 flex items-center gap-1.5">
                                  <span className="w-1 h-1 rounded-full bg-gray-300 flex-shrink-0" />
                                  {rail}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        <div>
                          <div className="text-[10px] text-gray-400 uppercase tracking-wider mb-1.5">典型应用</div>
                          <div className="flex flex-wrap gap-1">
                            {chip.typicalApplications.map((app, i) => (
                              <span key={i} className="px-1.5 py-0.5 rounded text-[10px] bg-blue-50 text-blue-700">
                                {app}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="bg-amber-50 border border-amber-100 rounded p-2.5">
                          <div className="text-[10px] text-amber-600 uppercase tracking-wider mb-1">设计要点</div>
                          <div className="text-xs text-amber-800 leading-relaxed">{chip.designNotes}</div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ============ EGAS & 电源标签 ============ */}
        {activeTab === 'egas' && (
          <div className="space-y-6">
            {/* EGAS 概述 */}
            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-[10px] text-gray-400 uppercase tracking-widest">EGAS 三层监控架构</span>
                <span className="text-[10px] text-gray-400">发动机控制安全监控概念</span>
              </div>

              <div className="bg-white border rounded-md p-4 mb-3" style={{ borderColor: 'var(--border)' }}>
                <div className="text-xs text-gray-600 leading-relaxed mb-3">{egasNotes.summary}</div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {egasNotes.keyPrinciples.map((p, i) => (
                    <div key={i} className="flex items-start gap-2 text-xs text-gray-600">
                      <span className="text-indigo-500 font-bold flex-shrink-0">{i + 1}.</span>
                      {p}
                    </div>
                  ))}
                </div>
                <div className="mt-3 pt-3 border-t text-xs text-gray-500 italic" style={{ borderColor: 'var(--border-light)' }}>
                  {egasNotes.modernRelation}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {egasLevels.map((level: EgasLevel) => {
                  const isExpanded = expandedEgas === level.level;
                  const colors = ['#2563eb', '#059669', '#dc2626'];
                  return (
                    <div key={level.level} className="dim-card">
                      <div
                        className="px-4 py-3 cursor-pointer"
                        onClick={() => setExpandedEgas(isExpanded ? null : level.level)}
                      >
                        <div className="flex items-center gap-2 mb-1">
                          <div className="w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-bold" style={{ background: colors[level.level - 1] }}>
                            L{level.level}
                          </div>
                          <div>
                            <div className="font-semibold text-sm">{level.name}</div>
                            <div className="text-[10px] text-gray-400 italic">{level.nameEn}</div>
                          </div>
                        </div>
                        <div className="text-xs text-gray-500 mt-1.5 leading-relaxed">{level.description}</div>
                      </div>

                      {isExpanded && (
                        <div className="border-t px-4 py-3 space-y-2.5" style={{ borderColor: 'var(--border-light)' }}>
                          <div>
                            <div className="text-[10px] text-gray-400 uppercase tracking-wider mb-1">职责</div>
                            <div className="text-xs text-gray-600">{level.responsibility}</div>
                          </div>
                          <div>
                            <div className="text-[10px] text-gray-400 uppercase tracking-wider mb-1">典型机制</div>
                            <div className="space-y-0.5">
                              {level.typicalMechanisms.map((m, i) => (
                                <div key={i} className="text-xs text-gray-600 flex items-start gap-1.5">
                                  <span className="w-1 h-1 rounded-full bg-gray-300 mt-1.5 flex-shrink-0" />
                                  {m}
                                </div>
                              ))}
                            </div>
                          </div>
                          <div>
                            <div className="text-[10px] text-gray-400 uppercase tracking-wider mb-1">故障反应</div>
                            <div className="text-xs text-gray-600">{level.faultReaction}</div>
                          </div>
                          <div>
                            <div className="text-[10px] text-gray-400 uppercase tracking-wider mb-1">硬件组件</div>
                            <div className="flex flex-wrap gap-1">
                              {level.hwComponents.map((h, i) => (
                                <span key={i} className="px-1.5 py-0.5 rounded text-[10px] bg-gray-100 text-gray-600">
                                  {h}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 电压监控指南 */}
            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-[10px] text-gray-400 uppercase tracking-widest">电源监控详细指南</span>
                <span className="text-[10px] text-gray-400">{voltageMonitorGuides.length} 路关键电源轨</span>
              </div>

              <div className="bg-white border rounded-md overflow-hidden" style={{ borderColor: 'var(--border)' }}>
                {/* 表头 */}
                <div className="hidden md:grid grid-cols-12 gap-2 px-4 py-2 bg-gray-50 border-b text-[10px] text-gray-400 uppercase tracking-wider" style={{ borderColor: 'var(--border)' }}>
                  <div className="col-span-2">电源轨</div>
                  <div className="col-span-2">典型值</div>
                  <div className="col-span-2">监控类型</div>
                  <div className="col-span-3">阈值</div>
                  <div className="col-span-2">响应时间</div>
                  <div className="col-span-1"></div>
                </div>

                {voltageMonitorGuides.map((vg: VoltageMonitorGuide) => {
                  const isExpanded = expandedVoltage === vg.rail;
                  return (
                    <div key={vg.rail} className="border-b last:border-b-0" style={{ borderColor: 'var(--border-light)' }}>
                      <div
                        className="grid grid-cols-1 md:grid-cols-12 gap-1 md:gap-2 px-4 py-2.5 cursor-pointer items-center hover:bg-gray-50"
                        onClick={() => setExpandedVoltage(isExpanded ? null : vg.rail)}
                      >
                        <div className="col-span-2 text-sm font-medium text-gray-800">{vg.rail}</div>
                        <div className="col-span-2 text-xs text-gray-500">{vg.typicalValue}</div>
                        <div className="col-span-2 text-xs text-gray-500">{vg.monitorType}</div>
                        <div className="col-span-3 text-xs text-gray-500">{vg.thresholds}</div>
                        <div className="col-span-2 text-xs text-gray-500">{vg.reactionTime}</div>
                        <div className="col-span-1 flex justify-end">
                          <svg
                            className={`w-4 h-4 text-gray-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                            fill="none" viewBox="0 0 24 24" stroke="currentColor"
                          >
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                          </svg>
                        </div>
                      </div>

                      {isExpanded && (
                        <div className="px-4 pb-3 pt-1 bg-gray-50">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <div>
                              <div className="text-[10px] text-gray-400 uppercase tracking-wider mb-1">设计要点</div>
                              <div className="text-xs text-gray-600 leading-relaxed">{vg.designNotes}</div>
                            </div>
                            <div>
                              <div className="text-[10px] text-gray-400 uppercase tracking-wider mb-1">芯片支持</div>
                              <div className="flex flex-wrap gap-1">
                                {vg.chipSupport.map((c, i) => (
                                  <span key={i} className="px-1.5 py-0.5 rounded text-[10px] bg-white border text-gray-600">
                                    {c}
                                  </span>
                                ))}
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ============ 架构检查标签 ============ */}
        {activeTab === 'checklist' && (
          <div>
            <div className="mb-3">
              <div className="text-[10px] text-gray-400 uppercase tracking-widest mb-1">安全架构检查清单</div>
              <div className="text-xs text-gray-500">
                逐项核对你的硬件架构设计。可截图此清单作为评审记录。 must = 必须项，should = 建议项。
              </div>
            </div>

            <div className="space-y-4">
              {architectureChecklist.map((cat: ChecklistCategory) => {
                const checkedCount = cat.items.filter(i => checklistState[i.id]).length;
                return (
                  <div key={cat.id} className="bg-white border rounded-md" style={{ borderColor: 'var(--border)' }}>
                    <div className="px-4 py-2.5 border-b flex items-center justify-between" style={{ borderColor: 'var(--border-light)', background: '#fafafa' }}>
                      <span className="text-sm font-semibold text-gray-700">{cat.name}</span>
                      <span className="text-[10px] text-gray-400">{checkedCount}/{cat.items.length} 已确认</span>
                    </div>
                    <div className="divide-y" style={{ borderColor: 'var(--border-light)' }}>
                      {cat.items.map(item => {
                        const checked = !!checklistState[item.id];
                        return (
                          <div key={item.id} className="px-4 py-3 flex items-start gap-3 hover:bg-gray-50">
                            <button
                              onClick={() => setChecklistState(prev => ({ ...prev, [item.id]: !checked }))}
                              className={`mt-0.5 w-4 h-4 rounded border flex-shrink-0 flex items-center justify-center transition-colors ${
                                checked
                                  ? 'bg-green-600 border-green-600'
                                  : 'border-gray-300 bg-white'
                              }`}
                            >
                              {checked && (
                                <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                </svg>
                              )}
                            </button>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-0.5">
                                <span className="text-xs font-medium text-gray-800">{item.question}</span>
                                <span className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${
                                  item.criticality === 'must'
                                    ? 'bg-red-50 text-red-700'
                                    : 'bg-blue-50 text-blue-700'
                                }`}>
                                  {item.criticality === 'must' ? '必须' : '建议'}
                                </span>
                              </div>
                              <div className="text-xs text-gray-500 mb-1">{item.description}</div>
                              <div className="text-[10px] text-amber-700 bg-amber-50 rounded px-2 py-1 inline-block">
                                💡 {item.hint}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ============ 避坑指南标签 ============ */}
        {activeTab === 'pitfalls' && (
          <div>
            <div className="mb-3 flex items-center justify-between">
              <span className="text-[10px] text-gray-400 uppercase tracking-widest">避坑指南</span>
              <span className="text-[10px] text-gray-400">{pitfalls.length} 个实战案例</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {pitfalls.map(p => {
                const dim = designDimensions.find(d => d.id === p.dimensionId);
                return (
                  <div key={p.id} className="pitfall-card">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: dim?.color || '#999' }} />
                      <span className="text-[10px] text-gray-400">{dim?.name}</span>
                    </div>
                    <div className="font-semibold text-sm mb-2" style={{ color: '#1a1a1a' }}>{p.title}</div>
                    <div className="text-xs text-gray-500 mb-2">{p.scenario}</div>
                    <div className="space-y-1.5">
                      <div className="flex gap-2">
                        <span className="text-[10px] text-red-600 font-medium flex-shrink-0 w-10">错误</span>
                        <span className="text-xs text-gray-600">{p.wrongApproach}</span>
                      </div>
                      <div className="flex gap-2">
                        <span className="text-[10px] text-green-700 font-medium flex-shrink-0 w-10">正确</span>
                        <span className="text-xs text-gray-600">{p.correctApproach}</span>
                      </div>
                      <div className="flex gap-2 pt-1 border-t" style={{ borderColor: 'var(--border-light)' }}>
                        <span className="text-[10px] text-gray-400 font-medium flex-shrink-0 w-10">教训</span>
                        <span className="text-xs text-gray-500 italic">{p.lesson}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 底部 */}
        <div className="mt-10 pt-6 border-t text-center" style={{ borderColor: 'var(--border-light)' }}>
          <div className="text-[10px] text-gray-400">
            SafetyHW · 基于 ISO 26262-5:2018 及公开芯片资料整理 · 仅供设计参考，具体项目需结合安全分析
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
