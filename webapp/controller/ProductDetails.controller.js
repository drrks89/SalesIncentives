sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/m/MessageToast",
    "sap/m/MessageBox",
    "sap/ui/core/UIComponent",
    "sap/ui/core/Fragment",
    "sap/ui/export/Spreadsheet"
], (Controller, MessageToast, UIComponent,Fragment,MessageBox,Spreadsheet) => {
    "use strict";

    return Controller.extend("com.salesinc.salesincentives.controller.ProductDetails", {

        onInit() {
            //for year only
            var oYearPicker = this.byId("yearPicker");
            oYearPicker.setMaxDate(new Date());

            this.onGoPress(); 
        },

        onGoPress: function () {
            var oView = this.getView();
            var sMonth = this.byId("monthSelect").getSelectedKey();
            var sYear  = this.byId("yearPicker").getValue();
            var oTable = oView.byId("productTable");

            if (!sMonth && !sYear) {
                sap.m.MessageToast.show("Please select Month and year");
                return;
            }

            var sBindingPath =
            "/ZC_ProductDetails(p_month='" + sMonth + "',p_year='" + sYear + "')/Set";

            var oTemplate = oView.byId("productTableItem").clone();

            oTable.bindItems({
                path: sBindingPath,
                template: oTemplate
            });
        },

        onRowPress: function (oEvent) {
            
            var oItem = oEvent.getSource();
            var oCtx  = oItem.getBindingContext();
            var oData = oCtx.getObject();

            var sMonth = this.byId("monthSelect").getSelectedKey();
            var sYear  = this.byId("yearPicker").getValue();

            var oRouter = sap.ui.core.UIComponent.getRouterFor(this);

            oRouter.navTo("RouteSalesInvoice", {
                product: oData.Product,
                year: sYear,
                month: sMonth
            });
        },
               
     
        onChartPress: async function () {
            debugger;
            var oView = this.getView();
            var sMonth = this.byId("monthSelect").getSelectedKey();
            var sYear = this.byId("yearPicker").getValue();

            if (!sMonth || !sYear) {
                sap.m.MessageBox.warning("Please select Month and Year first.");
                return;
            }

            if (!this._oChartDialog) {
                this._oChartDialog = await this.loadFragment({
                    name: "com.salesinc.salesincentives.fragment.ProductChart"
                });
                oView.addDependent(this._oChartDialog);
            }

            var oChart = this.byId("productChart");

            if (oChart.getDataset()) {
                oChart.getDataset().unbindData();
            }

            this._oChartDialog.open();
            oChart.setBusy(true);

            var sPath = "/ZC_ProductDetails(p_month='" + sMonth + "',p_year='" + sYear + "')/Set";
            oChart.getDataset().bindData({
                path: sPath,
                events: {
                    // dataRequested: function () {
                    //     oChart.setBusy(true);
                    // },
                    dataReceived: function () {
                        oChart.setBusy(false);
                    }
                    
                }
            });
        },

        onCloseChart: function () {
            var oChart = this.byId("productChart");
            
            if (oChart) {
                oChart.setBusy(true);
                var oBinding = oChart.getDataset().getBinding("data");
                if (oBinding) {
                    oBinding.refresh();
                }
            }

            this._oChartDialog.close();
        },
        
        onExportPress: function () {
            var oTable = this.byId("productTable");
            var oBinding = oTable.getBinding("items");

            if (!oBinding) {
                sap.m.MessageToast.show("No data to export");
                return;
            }

            var aData = [];
            var aContexts = oBinding.getContexts();

            aContexts.forEach(function (oContext) {
                aData.push(oContext.getObject());
            });

            if (aData.length === 0) {
                sap.m.MessageToast.show("No data available");
                return;
            }

            var aCols = [
                { label: "Product", property: "Product" },
                { label: "Product Description", property: "ProductDesc" },
                { label: "Quantity", property: "Qty", type: "number" },
                { label: "UOM", property: "UOM" },
                { label: "Net Value", property: "NetValue", type: "number" },
                { label: "Currency", property: "Currency" }
            ];

            var oSettings = {
                workbook: {
                    columns: aCols
                },
                dataSource: aData,
                fileName: "Product_Sales.xlsx"
            };

            var oSpreadsheet = new Spreadsheet(oSettings);
            oSpreadsheet.build().finally(function () {
                oSpreadsheet.destroy();
            });
        }

    });
});