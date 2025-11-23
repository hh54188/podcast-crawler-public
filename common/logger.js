// const appInsights = require("applicationinsights");
// appInsights
//     .setup("InstrumentationKey=xxx;IngestionEndpoint=https://xxx.in.applicationinsights.azure.com/;LiveEndpoint=https://xxx.livediagnostics.monitor.azure.com/")
//     .start();

// const client = appInsights.defaultClient;

// function trackRequestDependency(url, duration, method, payload, status) {
//     client.trackDependency({
//         target: url,
//         name: `${method ?? "GET"} ${url}`,
//         data: payload ?? "",
//         duration,
//         resultCode: status,
//         success: status < 400 ? true: false, 
//         dependencyTypeName: "HTTP"
//     });
// }

// function trackSQLDependency(name, duration, data) {
//     client.trackDependency({
//         target: process.env.MYSQL_HOST,
//         name,
//         data: data ?? "",
//         duration,
//         resultCode: 0,
//         success: true,
//         dependencyTypeName: "SQL"
//     });
// }

// function trackOtherDependency(name, duration, data) {
//     client.trackDependency({
//         target: 'other',
//         name,
//         data: data ?? "",
//         duration,
//         resultCode: 200,
//         success: true,
//         dependencyTypeName: "Other"
//     });
// }

// module.exports = {
//     trackRequestDependency,
//     trackSQLDependency,
//     trackOtherDependency
// }