/*
   Licensed to the Apache Software Foundation (ASF) under one or more
   contributor license agreements.  See the NOTICE file distributed with
   this work for additional information regarding copyright ownership.
   The ASF licenses this file to You under the Apache License, Version 2.0
   (the "License"); you may not use this file except in compliance with
   the License.  You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.
*/
var showControllersOnly = false;
var seriesFilter = "";
var filtersOnlySampleSeries = true;

/*
 * Add header in statistics table to group metrics by category
 * format
 *
 */
function summaryTableHeader(header) {
    var newRow = header.insertRow(-1);
    newRow.className = "tablesorter-no-sort";
    var cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Requests";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 3;
    cell.innerHTML = "Executions";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 7;
    cell.innerHTML = "Response Times (ms)";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Throughput";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 2;
    cell.innerHTML = "Network (KB/sec)";
    newRow.appendChild(cell);
}

/*
 * Populates the table identified by id parameter with the specified data and
 * format
 *
 */
function createTable(table, info, formatter, defaultSorts, seriesIndex, headerCreator) {
    var tableRef = table[0];

    // Create header and populate it with data.titles array
    var header = tableRef.createTHead();

    // Call callback is available
    if(headerCreator) {
        headerCreator(header);
    }

    var newRow = header.insertRow(-1);
    for (var index = 0; index < info.titles.length; index++) {
        var cell = document.createElement('th');
        cell.innerHTML = info.titles[index];
        newRow.appendChild(cell);
    }

    var tBody;

    // Create overall body if defined
    if(info.overall){
        tBody = document.createElement('tbody');
        tBody.className = "tablesorter-no-sort";
        tableRef.appendChild(tBody);
        var newRow = tBody.insertRow(-1);
        var data = info.overall.data;
        for(var index=0;index < data.length; index++){
            var cell = newRow.insertCell(-1);
            cell.innerHTML = formatter ? formatter(index, data[index]): data[index];
        }
    }

    // Create regular body
    tBody = document.createElement('tbody');
    tableRef.appendChild(tBody);

    var regexp;
    if(seriesFilter) {
        regexp = new RegExp(seriesFilter, 'i');
    }
    // Populate body with data.items array
    for(var index=0; index < info.items.length; index++){
        var item = info.items[index];
        if((!regexp || filtersOnlySampleSeries && !info.supportsControllersDiscrimination || regexp.test(item.data[seriesIndex]))
                &&
                (!showControllersOnly || !info.supportsControllersDiscrimination || item.isController)){
            if(item.data.length > 0) {
                var newRow = tBody.insertRow(-1);
                for(var col=0; col < item.data.length; col++){
                    var cell = newRow.insertCell(-1);
                    cell.innerHTML = formatter ? formatter(col, item.data[col]) : item.data[col];
                }
            }
        }
    }

    // Add support of columns sort
    table.tablesorter({sortList : defaultSorts});
}

$(document).ready(function() {

    // Customize table sorter default options
    $.extend( $.tablesorter.defaults, {
        theme: 'blue',
        cssInfoBlock: "tablesorter-no-sort",
        widthFixed: true,
        widgets: ['zebra']
    });

    var data = {"OkPercent": 100.0, "KoPercent": 0.0};
    var dataset = [
        {
            "label" : "FAIL",
            "data" : data.KoPercent,
            "color" : "#FF6347"
        },
        {
            "label" : "PASS",
            "data" : data.OkPercent,
            "color" : "#9ACD32"
        }];
    $.plot($("#flot-requests-summary"), dataset, {
        series : {
            pie : {
                show : true,
                radius : 1,
                label : {
                    show : true,
                    radius : 3 / 4,
                    formatter : function(label, series) {
                        return '<div style="font-size:8pt;text-align:center;padding:2px;color:white;">'
                            + label
                            + '<br/>'
                            + Math.round10(series.percent, -2)
                            + '%</div>';
                    },
                    background : {
                        opacity : 0.5,
                        color : '#000'
                    }
                }
            }
        },
        legend : {
            show : true
        }
    });

    // Creates APDEX table
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.7777777777777778, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [1.0, 500, 1500, "Click Sign out -1"], "isController": false}, {"data": [1.0, 500, 1500, "Click Sign out -0"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "search login"], "isController": true}, {"data": [0.6666666666666666, 500, 1500, "Click Login"], "isController": true}, {"data": [1.0, 500, 1500, "Click Login-0"], "isController": false}, {"data": [0.75, 500, 1500, "search_signout-0"], "isController": false}, {"data": [1.0, 500, 1500, "Click Login-1"], "isController": false}, {"data": [1.0, 500, 1500, "search click advanced"], "isController": false}, {"data": [0.75, 500, 1500, "launch URL-19"], "isController": false}, {"data": [1.0, 500, 1500, "search_signout-1"], "isController": false}, {"data": [0.375, 500, 1500, "Launch URL"], "isController": false}, {"data": [0.5833333333333334, 500, 1500, "search_signout"], "isController": true}, {"data": [1.0, 500, 1500, "search login-1"], "isController": false}, {"data": [1.0, 500, 1500, "search login-0"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "Click Sign out "], "isController": true}, {"data": [0.8, 500, 1500, "search hit url"], "isController": false}, {"data": [1.0, 500, 1500, "launch URL-23"], "isController": false}, {"data": [1.0, 500, 1500, "launch URL-01"], "isController": true}, {"data": [0.75, 500, 1500, "search_ Search fish"], "isController": true}]}, function(index, item){
        switch(index){
            case 0:
                item = item.toFixed(3);
                break;
            case 1:
            case 2:
                item = formatDuration(item);
                break;
        }
        return item;
    }, [[0, 0]], 3);

    // Create statistics table
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 44, 0, 0.0, 583.5909090909092, 327, 2749, 406.0, 1139.5, 1448.5, 2749.0, 0.21203899589897304, 0.9645948338385324, 0.3239411453238173], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["Click Sign out -1", 2, 0, 0.0, 386.5, 363, 410, 386.5, 410.0, 410.0, 410.0, 0.06937458808838322, 0.34199503971695167, 0.08245007197613514], "isController": false}, {"data": ["Click Sign out -0", 2, 0, 0.0, 376.5, 351, 402, 376.5, 402.0, 402.0, 402.0, 0.06951927421877716, 0.01561468073273315, 0.08323303729709063], "isController": false}, {"data": ["search login", 6, 0, 0.0, 773.3333333333334, 327, 1186, 794.0, 1186.0, 1186.0, 1186.0, 0.054701104050616754, 0.3746455824300054, 0.15439885196057873], "isController": true}, {"data": ["Click Login", 6, 0, 0.0, 747.6666666666666, 364, 1139, 752.5, 1139.0, 1139.0, 1139.0, 0.14328358208955225, 0.9813432835820896, 0.40401119402985075], "isController": true}, {"data": ["Click Login-0", 2, 0, 0.0, 398.5, 373, 424, 398.5, 424.0, 424.0, 424.0, 0.06953135864274787, 0.01561739500764845, 0.11173227602211097], "isController": false}, {"data": ["search_signout-0", 2, 0, 0.0, 752.0, 381, 1123, 752.0, 1123.0, 1123.0, 1123.0, 0.022378874342620567, 0.005026504979299541, 0.02681531134608929], "isController": false}, {"data": ["Click Login-1", 2, 0, 0.0, 352.0, 340, 364, 352.0, 364.0, 364.0, 364.0, 0.06961606738835323, 0.34977994796198963, 0.09426042718159351], "isController": false}, {"data": ["search click advanced", 4, 0, 0.0, 358.0, 347, 369, 358.0, 369.0, 369.0, 369.0, 0.03820038009378193, 0.15280152037512773, 0.047526644765115415], "isController": false}, {"data": ["launch URL-19", 2, 0, 0.0, 552.5, 352, 753, 552.5, 753.0, 753.0, 753.0, 0.06972042111134351, 1.1295525256222547, 0.0743162496513979], "isController": false}, {"data": ["search_signout-1", 2, 0, 0.0, 348.0, 347, 349, 348.0, 349.0, 349.0, 349.0, 0.02257412779213743, 0.1112833956003025, 0.026861889369843225], "isController": false}, {"data": ["Launch URL", 4, 0, 0.0, 1854.25, 407, 3101, 1954.5, 3101.0, 3101.0, 3101.0, 0.12627458408308867, 1.6787490726710232, 0.2085565335259021], "isController": false}, {"data": ["search_signout", 6, 0, 0.0, 955.6666666666667, 327, 1809, 894.5, 1809.0, 1809.0, 1809.0, 0.055185607593539604, 0.3682992600529782, 0.13162270404878407], "isController": true}, {"data": ["search login-1", 2, 0, 0.0, 410.0, 409, 411, 410.0, 411.0, 411.0, 411.0, 0.022527596305474205, 0.11318797167154765, 0.03053545280468574], "isController": false}, {"data": ["search login-0", 2, 0, 0.0, 383.5, 370, 397, 383.5, 397.0, 397.0, 397.0, 0.022537750732476897, 0.0050621901059274286, 0.036249683062880324], "isController": false}, {"data": ["Click Sign out ", 6, 0, 0.0, 781.0, 408, 1221, 763.5, 1221.0, 1221.0, 1221.0, 0.1702948939914285, 1.136518853063889, 0.40578080208895073], "isController": true}, {"data": ["search hit url", 5, 0, 0.0, 692.4, 0, 1384, 347.0, 1384.0, 1384.0, 1384.0, 0.02813303549826419, 0.11689496038868602, 0.024638384994964187], "isController": false}, {"data": ["launch URL-23", 2, 0, 0.0, 410.0, 384, 436, 410.0, 436.0, 436.0, 436.0, 0.06969612489545582, 0.2786483743378868, 0.08660968645455812], "isController": false}, {"data": ["launch URL-01", 2, 0, 0.0, 410.0, 384, 436, 410.0, 436.0, 436.0, 436.0, 0.06964273278083433, 0.27843491016087474, 0.08654333736680828], "isController": true}, {"data": ["search_ Search fish", 4, 0, 0.0, 781.5, 407, 1156, 781.5, 1156.0, 1156.0, 1156.0, 0.04060583911966541, 0.167261161530028, 0.06213803701222236], "isController": true}]}, function(index, item){
        switch(index){
            // Errors pct
            case 3:
                item = item.toFixed(2) + '%';
                break;
            // Mean
            case 4:
            // Mean
            case 7:
            // Median
            case 8:
            // Percentile 1
            case 9:
            // Percentile 2
            case 10:
            // Percentile 3
            case 11:
            // Throughput
            case 12:
            // Kbytes/s
            case 13:
            // Sent Kbytes/s
                item = item.toFixed(2);
                break;
        }
        return item;
    }, [[0, 0]], 0, summaryTableHeader);

    // Create error table
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": []}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 44, 0, "", "", "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
