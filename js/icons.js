(function (CRM) {
  const h = React.createElement;

  function makeSvg(size, strokeWidth, children) {
    return h(
      'svg',
      {
        width: size,
        height: size,
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: strokeWidth || 2,
        strokeLinecap: 'round',
        strokeLinejoin: 'round'
      },
      ...children
    );
  }

  CRM.Icons = {
    DashboardIcon: ({ size = 18 }) =>
      makeSvg(size, 2, [
        h('rect', { key: 1, x: 3, y: 3, width: 7, height: 9, rx: 1.5 }),
        h('rect', { key: 2, x: 14, y: 3, width: 7, height: 5, rx: 1.5 }),
        h('rect', { key: 3, x: 14, y: 12, width: 7, height: 9, rx: 1.5 }),
        h('rect', { key: 4, x: 3, y: 16, width: 7, height: 5, rx: 1.5 })
      ]),

    ClientsIcon: ({ size = 18 }) =>
      makeSvg(size, 2, [
        h('path', { key: 1, d: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2' }),
        h('circle', { key: 2, cx: 9, cy: 7, r: 4 }),
        h('path', { key: 3, d: 'M22 21v-2a4 4 0 0 0-3-3.87' }),
        h('path', { key: 4, d: 'M16 3.13a4 4 0 0 1 0 7.75' })
      ]),

    LeadsIcon: ({ size = 18 }) =>
      makeSvg(size, 2, [h('path', { key: 1, d: 'M22 12h-4l-3 9L9 3l-3 9H2' })]),

    FollowUpsIcon: ({ size = 18 }) =>
      makeSvg(size, 2, [
        h('rect', { key: 1, x: 3, y: 4, width: 18, height: 18, rx: 2, ry: 2 }),
        h('line', { key: 2, x1: 16, y1: 2, x2: 16, y2: 6 }),
        h('line', { key: 3, x1: 8, y1: 2, x2: 8, y2: 6 }),
        h('line', { key: 4, x1: 3, y1: 10, x2: 21, y2: 10 }),
        h('path', { key: 5, d: 'm9 16 2 2 4-4' })
      ]),

    ReportsIcon: ({ size = 18 }) =>
      makeSvg(size, 2, [
        h('path', { key: 1, d: 'M3 3v18h18' }),
        h('path', { key: 2, d: 'M18 17V9' }),
        h('path', { key: 3, d: 'M13 17V5' }),
        h('path', { key: 4, d: 'M8 17v-3' })
      ]),

    PlusIcon: ({ size = 16 }) =>
      makeSvg(size, 2.2, [
        h('line', { key: 1, x1: 12, y1: 5, x2: 12, y2: 19 }),
        h('line', { key: 2, x1: 5, y1: 12, x2: 19, y2: 12 })
      ]),

    SearchIcon: ({ size = 16 }) =>
      makeSvg(size, 2, [
        h('circle', { key: 1, cx: 11, cy: 11, r: 8 }),
        h('line', { key: 2, x1: 21, y1: 21, x2: 16.65, y2: 16.65 })
      ]),

    EditIcon: ({ size = 15 }) =>
      makeSvg(size, 2, [
        h('path', { key: 1, d: 'M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7' }),
        h('path', { key: 2, d: 'M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z' })
      ]),

    TrashIcon: ({ size = 15 }) =>
      makeSvg(size, 2, [
        h('polyline', { key: 1, points: '3 6 5 6 21 6' }),
        h('path', {
          key: 2,
          d: 'M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2'
        })
      ]),

    CheckCircleIcon: ({ size = 18 }) =>
      makeSvg(size, 2, [
        h('path', { key: 1, d: 'M22 11.08V12a10 10 0 1 1-5.93-9.14' }),
        h('polyline', { key: 2, points: '22 4 12 14.01 9 11.01' })
      ]),

    ClockIcon: ({ size = 18 }) =>
      makeSvg(size, 2, [
        h('circle', { key: 1, cx: 12, cy: 12, r: 10 }),
        h('polyline', { key: 2, points: '12 6 12 12 16 14' })
      ]),

    MenuIcon: ({ size = 20 }) =>
      makeSvg(size, 2, [
        h('line', { key: 1, x1: 3, y1: 6, x2: 21, y2: 6 }),
        h('line', { key: 2, x1: 3, y1: 12, x2: 21, y2: 12 }),
        h('line', { key: 3, x1: 3, y1: 18, x2: 21, y2: 18 })
      ]),

    CloseIcon: ({ size = 18 }) =>
      makeSvg(size, 2, [
        h('line', { key: 1, x1: 18, y1: 6, x2: 6, y2: 18 }),
        h('line', { key: 2, x1: 6, y1: 6, x2: 18, y2: 18 })
      ]),

    DownloadIcon: ({ size = 16 }) =>
      makeSvg(size, 2, [
        h('path', { key: 1, d: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4' }),
        h('polyline', { key: 2, points: '7 10 12 15 17 10' }),
        h('line', { key: 3, x1: 12, y1: 15, x2: 12, y2: 3 })
      ]),

    PrinterIcon: ({ size = 16 }) =>
      makeSvg(size, 2, [
        h('polyline', { key: 1, points: '6 9 6 2 18 2 18 9' }),
        h('path', {
          key: 2,
          d: 'M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2'
        }),
        h('rect', { key: 3, x: 6, y: 14, width: 12, height: 8 })
      ]),

    RefreshIcon: ({ size = 15 }) =>
      makeSvg(size, 2, [
        h('polyline', { key: 1, points: '23 4 23 10 17 10' }),
        h('polyline', { key: 2, points: '1 20 1 14 7 14' }),
        h('path', {
          key: 3,
          d: 'M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15'
        })
      ]),

    DatabaseIcon: ({ size = 15 }) =>
      makeSvg(size, 2, [
        h('ellipse', { key: 1, cx: 12, cy: 5, rx: 9, ry: 3 }),
        h('path', { key: 2, d: 'M21 12c0 1.66-4 3-9 3s-9-1.34-9-3' }),
        h('path', { key: 3, d: 'M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5' })
      ]),

    BrandBriefcaseIcon: ({ size = 20 }) =>
      makeSvg(size, 2.1, [
        h('rect', { key: 1, x: 2, y: 7, width: 20, height: 14, rx: 2, ry: 2 }),
        h('path', { key: 2, d: 'M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16' })
      ]),

    LockIcon: ({ size = 16 }) =>
      makeSvg(size, 2, [
        h('rect', { key: 1, x: 3, y: 11, width: 18, height: 11, rx: 2, ry: 2 }),
        h('path', { key: 2, d: 'M7 11V7a5 5 0 0 1 10 0v4' })
      ]),

    MailIcon: ({ size = 16 }) =>
      makeSvg(size, 2, [
        h('rect', { key: 1, x: 2, y: 4, width: 20, height: 16, rx: 2 }),
        h('path', { key: 2, d: 'm22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7' })
      ]),

    EyeIcon: ({ size = 16 }) =>
      makeSvg(size, 2, [
        h('path', { key: 1, d: 'M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z' }),
        h('circle', { key: 2, cx: 12, cy: 12, r: 3 })
      ]),

    EyeOffIcon: ({ size = 16 }) =>
      makeSvg(size, 2, [
        h('path', {
          key: 1,
          d: 'M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24'
        }),
        h('line', { key: 2, x1: 1, y1: 1, x2: 23, y2: 23 })
      ]),

    LogOutIcon: ({ size = 15 }) =>
      makeSvg(size, 2, [
        h('path', { key: 1, d: 'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4' }),
        h('polyline', { key: 2, points: '16 17 21 12 16 7' }),
        h('line', { key: 3, x1: 21, y1: 12, x2: 9, y2: 12 })
      ]),

    UserIcon: ({ size = 16 }) =>
      makeSvg(size, 2, [
        h('path', { key: 1, d: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2' }),
        h('circle', { key: 2, cx: 12, cy: 7, r: 4 })
      ]),

    ShieldCheckIcon: ({ size = 16 }) =>
      makeSvg(size, 2, [
        h('path', { key: 1, d: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z' }),
        h('path', { key: 2, d: 'm9 12 2 2 4-4' })
      ])
  };
})((window.CRM = window.CRM || {}));
