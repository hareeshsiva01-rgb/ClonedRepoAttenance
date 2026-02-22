package com.presentia.report.service;

import com.lowagie.text.*;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;
import com.presentia.report.controller.ReportController.DepartmentSummaryResponse;
import com.presentia.report.controller.ReportController.LopResponse;
import com.presentia.report.controller.ReportController.MonthlySummaryResponse;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.ss.usermodel.Workbook;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.util.List;

@Service
public class ExportService {

    public byte[] exportExcel(ReportService reportService, String authHeader, int year, int month, String type) {
        try (Workbook workbook = new XSSFWorkbook(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            MonthlySummaryResponse monthlyData = null;
            List<DepartmentSummaryResponse> deptData = null;
            List<LopResponse> lopData = null;
            if ("monthly".equalsIgnoreCase(type)) {
                monthlyData = reportService.getMonthlySummary(authHeader, year, month);
            } else if ("department".equalsIgnoreCase(type)) {
                deptData = reportService.getDepartmentSummary(authHeader, year, month);
            } else {
                lopData = reportService.getLopReport(authHeader, year, month);
            }
            if ("monthly".equalsIgnoreCase(type) && monthlyData != null) {
                MonthlySummaryResponse data = monthlyData;
                Sheet sheet = workbook.createSheet("Monthly Summary");
                int rowNum = 0;
                createRow(sheet, rowNum++, "Metric", "Value");
                createRow(sheet, rowNum++, "Total Employees", String.valueOf(data.getTotalEmployees()));
                createRow(sheet, rowNum++, "Total Present Days", String.valueOf(data.getTotalPresentDays()));
                createRow(sheet, rowNum++, "Total Absent Days", String.valueOf(data.getTotalAbsentDays()));
                createRow(sheet, rowNum++, "Total Leave Days", String.valueOf(data.getTotalLeaveDays()));
                createRow(sheet, rowNum++, "Avg Attendance %", String.valueOf(data.getAvgAttendancePercent()));
                createRow(sheet, rowNum++, "Total LOP Days", String.valueOf(data.getTotalLopDays()));
                createRow(sheet, rowNum++, "Working Days", String.valueOf(data.getWorkingDays()));
                createRow(sheet, rowNum++, "Total Man Hours", String.valueOf(data.getTotalManHours()));
            } else if ("department".equalsIgnoreCase(type) && deptData != null) {
                List<DepartmentSummaryResponse> data = deptData;
                Sheet sheet = workbook.createSheet("Department Summary");
                int rowNum = 0;
                createRow(sheet, rowNum++, "Department", "Employees", "Attendance %", "LOP Days");
                for (DepartmentSummaryResponse d : data) {
                    createRow(sheet, rowNum++, d.getDepartment(), String.valueOf(d.getEmployees()),
                            String.valueOf(d.getAttendancePercent()), String.valueOf(d.getLopDays()));
                }
            } else if (lopData != null) {
                List<LopResponse> data = lopData;
                Sheet sheet = workbook.createSheet("LOP Report");
                int rowNum = 0;
                createRow(sheet, rowNum++, "Name", "Employee ID", "Department", "LOP Days", "Amount");
                for (LopResponse r : data) {
                    createRow(sheet, rowNum++, r.getName(), r.getEmployeeId(), r.getDepartment(),
                            String.valueOf(r.getLopDays()), String.valueOf(r.getAmount()));
                }
            }
            workbook.write(out);
            return out.toByteArray();
        } catch (Exception e) {
            throw new RuntimeException("Export failed: " + e.getMessage());
        }
    }

    public byte[] exportPdf(ReportService reportService, String authHeader, int year, int month, String type) {
        try (ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            Document document = new Document(PageSize.A4);
            PdfWriter.getInstance(document, out);
            document.open();
            document.add(new Paragraph(type + " Report - " + year + "/" + month, FontFactory.getFont(FontFactory.HELVETICA_BOLD, 16)));
            document.add(new Paragraph(" "));

            MonthlySummaryResponse monthlyData = "monthly".equalsIgnoreCase(type) ? reportService.getMonthlySummary(authHeader, year, month) : null;
            List<DepartmentSummaryResponse> deptData = "department".equalsIgnoreCase(type) ? reportService.getDepartmentSummary(authHeader, year, month) : null;
            List<LopResponse> lopData = (!"monthly".equalsIgnoreCase(type) && !"department".equalsIgnoreCase(type)) ? reportService.getLopReport(authHeader, year, month) : null;

            if ("monthly".equalsIgnoreCase(type) && monthlyData != null) {
                MonthlySummaryResponse data = monthlyData;
                PdfPTable table = new PdfPTable(2);
                table.addCell(createCell("Metric"));
                table.addCell(createCell("Value"));
                table.addCell(createCell("Total Employees"));
                table.addCell(createCell(String.valueOf(data.getTotalEmployees())));
                table.addCell(createCell("Total Present Days"));
                table.addCell(createCell(String.valueOf(data.getTotalPresentDays())));
                table.addCell(createCell("Total LOP Days"));
                table.addCell(createCell(String.valueOf(data.getTotalLopDays())));
                document.add(table);
            } else if ("department".equalsIgnoreCase(type) && deptData != null) {
                List<DepartmentSummaryResponse> data = deptData;
                PdfPTable table = new PdfPTable(4);
                table.addCell(createCell("Department"));
                table.addCell(createCell("Employees"));
                table.addCell(createCell("Attendance %"));
                table.addCell(createCell("LOP Days"));
                for (DepartmentSummaryResponse d : data) {
                    table.addCell(createCell(d.getDepartment()));
                    table.addCell(createCell(String.valueOf(d.getEmployees())));
                    table.addCell(createCell(String.valueOf(d.getAttendancePercent())));
                    table.addCell(createCell(String.valueOf(d.getLopDays())));
                }
                document.add(table);
            } else if (lopData != null) {
                List<LopResponse> data = lopData;
                PdfPTable table = new PdfPTable(5);
                table.addCell(createCell("Name"));
                table.addCell(createCell("Employee ID"));
                table.addCell(createCell("Department"));
                table.addCell(createCell("LOP Days"));
                table.addCell(createCell("Amount"));
                for (LopResponse r : data) {
                    table.addCell(createCell(r.getName()));
                    table.addCell(createCell(r.getEmployeeId()));
                    table.addCell(createCell(r.getDepartment()));
                    table.addCell(createCell(String.valueOf(r.getLopDays())));
                    table.addCell(createCell(String.valueOf(r.getAmount())));
                }
                document.add(table);
            }
            document.close();
            return out.toByteArray();
        } catch (Exception e) {
            throw new RuntimeException("PDF export failed: " + e.getMessage());
        }
    }

    private static void createRow(Sheet sheet, int rowNum, String... values) {
        Row row = sheet.createRow(rowNum);
        for (int i = 0; i < values.length; i++) {
            row.createCell(i).setCellValue(values[i] != null ? values[i] : "");
        }
    }

    private static PdfPCell createCell(String text) {
        return new PdfPCell(new Phrase(text != null ? text : ""));
    }
}
