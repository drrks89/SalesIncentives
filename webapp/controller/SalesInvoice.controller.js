sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/ui/export/Spreadsheet",
    "sap/ui/export/library"
], function (Controller,Filter,FilterOperator,Spreadsheet,library) {
    "use strict";

    return Controller.extend("com.salesinc.salesincentives.controller.SalesInvoice", {

        onInit: function () {

            //for match the row and redirect to sales invoice page

            var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
            oRouter.getRoute("RouteSalesInvoice")
                .attachPatternMatched(this._onRouteMatched, this);
        },


        _onRouteMatched: function (oEvent) {
            var oArgs = oEvent.getParameter("arguments");

            this._product = oArgs.product;
            this._month   = oArgs.month;
            this._year    = oArgs.year;
             
            this._bindInvoiceTable();
        },
        _bindInvoiceTable: function () {
            var sPath =
                "/ZC_Sales_Inv_Items(" +
                "p_month='" + this._month + "'," +
                "p_year='" + this._year + "'" +
                ")/Set";

            var oTable = this.byId("salesInvoiceTable");
            oTable.unbindItems();

            oTable.bindItems({
                path: sPath,
                filters: [
                    new Filter("Product", FilterOperator.EQ, this._product)
                ],
                template: new sap.m.ColumnListItem({
                    cells: [
                        new sap.m.Text({ text: "{SalesInvoice}" }),
                        new sap.m.Text({ text: "{LineItem}" }),
                        new sap.m.Text({
                            text: {
                                path: "InvoiceDate",
                                type: "sap.ui.model.type.Date",
                                formatOptions: {
                                    pattern: "dd-MM-yyyy"
                                }
                            }
                        }),
                        new sap.m.Text({ text: "{SalesGroup}" }),
                        new sap.m.Text({ text: "{CustomerCode}" }),
                        new sap.m.Text({ text: "{CustomerName}" }),
                        new sap.m.Text({ text: "{Product}" }),
                        new sap.m.Text({ text: "{ProductDesc}" }),
                        new sap.m.Text({ text: "{UOM}" }),
                        new sap.m.Text({ text: "{Qty}" }),
                        new sap.m.Text({ text: "{NetValue}" })
                    ]
                }),
                templateShareable: false
            });
        },
        onExportPress: function () {
            var oTable = this.byId("salesInvoiceTable");
            var oBinding = oTable.getBinding("items");

            if (!oBinding) {
                sap.m.MessageToast.show("No data to export");
                return;
            }

            var aCols = [
                { label: "Sales Invoice", property: "SalesInvoice" },
                { label: "Line Item", property: "LineItem" },
                { label: "Invoice Date", property: "InvoiceDate", type: "date" },
                { label: "Sales Group", property: "SalesGroup" },
                { label: "Customer Code", property: "CustomerCode" },
                { label: "Customer Name", property: "CustomerName" },
                { label: "Product", property: "Product" },
                { label: "Product Description", property: "ProductDesc" },
                { label: "UOM", property: "UOM" },
                { label: "Quantity", property: "Qty", type: "number" },
                { label: "Net Value", property: "NetValue", type: "number" }
            ];

            var oSettings = {
                workbook: {
                    columns: aCols
                },
                dataSource: oBinding,
                fileName: "Sales_Invoice_Report.xlsx"
            };

            var oSpreadsheet = new Spreadsheet(oSettings);
            oSpreadsheet.build().finally(function () {
                oSpreadsheet.destroy();
            });
        }

    });
});
