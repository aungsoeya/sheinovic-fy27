/**
 * excelExport.js — Styled .xlsx Export helper using ExcelJS
 * Borders, column widths, header fills, subtotal fills, and #,##0 number format.
 */
window.ExcelExportHelper = {
  async exportTableToXlsx({ filename = 'export.xlsx', sheetName = 'Sheet1', title = '', columns = [], rows = [] }) {
    if (typeof ExcelJS === 'undefined') {
      alert('ExcelJS library မတွေ့ပါ။ index.html တွင် exceljs.min.js script ထည့်ထားခြင်း ရှိ/မရှိ စစ်ဆေးပါ။');
      return;
    }

    const wb = new ExcelJS.Workbook();
    const ws = wb.addWorksheet(sheetName.slice(0, 31));

    const thinBorder = {
      top: { style: 'thin', color: { argb: 'FF94A3B8' } },
      left: { style: 'thin', color: { argb: 'FF94A3B8' } },
      bottom: { style: 'thin', color: { argb: 'FF94A3B8' } },
      right: { style: 'thin', color: { argb: 'FF94A3B8' } }
    };

    // Title Row
    let currentRow = 1;
    if (title) {
      ws.mergeCells(currentRow, 1, currentRow, columns.length);
      const tCell = ws.getCell(currentRow, 1);
      tCell.value = title;
      tCell.font = { bold: true, size: 13, color: { argb: 'FFFFFFFF' } };
      tCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0F172A' } };
      tCell.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
      ws.getRow(currentRow).height = 24;
      currentRow++;
    }

    // Header Row
    const headerRow = ws.getRow(currentRow);
    columns.forEach((col, idx) => {
      const cell = headerRow.getCell(idx + 1);
      cell.value = col.header;
      cell.font = { bold: true, size: 11, color: { argb: 'FF0F172A' } };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFDDEBF7' } };
      cell.border = thinBorder;
      cell.alignment = { vertical: 'middle', horizontal: col.align || 'left', wrapText: true };
      ws.getColumn(idx + 1).width = col.width || 16;
    });
    headerRow.height = 22;
    const headerRowNum = currentRow;
    currentRow++;

    // Freeze panes below header
    ws.views = [{ state: 'frozen', ySplit: headerRowNum }];

    // Data Rows
    rows.forEach(r => {
      const rowObj = ws.getRow(currentRow);
      const styleType = r._style || 'normal'; // 'group' | 'subtotal' | 'total' | 'normal'

      if (r._mergeFull) {
        ws.mergeCells(currentRow, 1, currentRow, columns.length);
        const mCell = rowObj.getCell(1);
        mCell.value = r._label || '';
        mCell.font = { bold: true, size: 10.5, color: { argb: 'FF0F172A' } };
        mCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF1F5F9' } };
        mCell.border = thinBorder;
        mCell.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
      } else {
        columns.forEach((col, idx) => {
          const cell = rowObj.getCell(idx + 1);
          const val = r[col.key];
          cell.value = val !== undefined && val !== null ? val : '';
          cell.border = thinBorder;
          cell.alignment = { vertical: 'middle', horizontal: col.align || 'left', wrapText: true };

          if (col.numFmt && typeof val === 'number') {
            cell.numFmt = col.numFmt;
          }

          if (styleType === 'subtotal') {
            cell.font = { bold: true, size: 10.5 };
            cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE2EFDA' } };
          } else if (styleType === 'total') {
            cell.font = { bold: true, size: 11 };
            cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFDDEBF7' } };
          } else {
            cell.font = { size: 10.5 };
          }
        });
      }
      rowObj.height = styleType === 'total' ? 22 : 19;
      currentRow++;
    });

    const buffer = await wb.xlsx.writeBuffer();
    const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }
};
