const $=s=>document.querySelector(s),$$=s=>Array.from(document.querySelectorAll(s))
const lang=document.documentElement.lang==='en'?1:0,tr=(r,e)=>lang?e:r
const media={"names":["openai","claude","gemini","n8n","github","gmail","make","twilio","vercel","zapier","telegram","cloudflare"],"brands":["data:image/svg+xml;base64,PHN2ZyByb2xlPSJpbWciIHZpZXdCb3g9IjAgMCAyNCAyNCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIiBmaWxsPSIjQzlDREQxIj48dGl0bGU+T3BlbkFJPC90aXRsZT48cGF0aCBkPSJNOS4yMDUgOC42NTh2LTIuMjZjMC0uMTkuMDcyLS4zMzMuMjM4LS40MjhsNC41NDMtMi42MTZjLjYxOS0uMzU3IDEuMzU2LS41MjMgMi4xMTctLjUyMyAyLjg1NCAwIDQuNjYyIDIuMjEyIDQuNjYyIDQuNTY2IDAgLjE2NyAwIC4zNTctLjAyNC41NDdsLTQuNzEtMi43NTlhLjc5Ny43OTcgMCAwMC0uODU2IDBsLTUuOTcgMy40NzN6bTEwLjYwOSA4LjhWMTIuMDZjMC0uMzMzLS4xNDMtLjU3LS40MjktLjczN2wtNS45Ny0zLjQ3MyAxLjk1LTEuMTE4YS40MzMuNDMzIDAgMDEuNDc2IDBsNC41NDMgMi42MTdjMS4zMDkuNzYgMi4xODkgMi4zNzggMi4xODkgMy45NDggMCAxLjgwOC0xLjA3IDMuNDczLTIuNzYgNC4xNjN6TTcuODAyIDEyLjcwM2wtMS45NS0xLjE0MmMtLjE2Ny0uMDk1LS4yMzktLjIzOC0uMjM5LS40MjhWNS44OTljMC0yLjU0NSAxLjk1LTQuNDcyIDQuNTkxLTQuNDcyIDEgMCAxLjkyNy4zMzMgMi43MTIuOTI4TDguMjMgNS4wNjdjLS4yODUuMTY2LS40MjguNDA0LS40MjguNzM3djYuODk4ek0xMiAxNS4xMjhsLTIuNzk1LTEuNTd2LTMuMzNMMTIgOC42NThsMi43OTUgMS41N3YzLjMzTDEyIDE1LjEyOHptMS43OTYgNy4yM2MtMSAwLTEuOTI3LS4zMzItMi43MTItLjkyN2w0LjY4Ni0yLjcxMmMuMjg1LS4xNjYuNDI4LS40MDQuNDI4LS43Mzd2LTYuODk4bDEuOTc0IDEuMTQyYy4xNjcuMDk1LjIzOC4yMzguMjM4LjQyOHY1LjIzM2MwIDIuNTQ1LTEuOTc0IDQuNDcyLTQuNjE0IDQuNDcyem0tNS42MzctNS4zMDNsLTQuNTQ0LTIuNjE3Yy0xLjMwOC0uNzYxLTIuMTg4LTIuMzc4LTIuMTg4LTMuOTQ4QTQuNDgyIDQuNDgyIDAgMDE0LjIxIDYuMzI3djUuNDIzYzAgLjMzMy4xNDMuNTcxLjQyOC43MzhsNS45NDcgMy40NDktMS45NSAxLjExOGEuNDMyLjQzMiAwIDAxLS40NzYgMHptLS4yNjIgMy45Yy0yLjY4OCAwLTQuNjYyLTIuMDIxLTQuNjYyLTQuNTE5IDAtLjE5LjAyNC0uMzguMDQ3LS41N2w0LjY4NiAyLjcxYy4yODYuMTY3LjU3MS4xNjcuODU2IDBsNS45Ny0zLjQ0OHYyLjI2YzAgLjE5LS4wNy4zMzMtLjIzNy40MjhsLTQuNTQzIDIuNjE2Yy0uNjE5LjM1Ny0xLjM1Ni41MjMtMi4xMTcuNTIzem01Ljg5OSAyLjgzYTUuOTQ3IDUuOTQ3IDAgMDA1LjgyNy00Ljc1NkMyMi4yODcgMTguMzM5IDI0IDE1Ljg0IDI0IDEzLjI5NmMwLTEuNjY1LS43MTMtMy4yODItMS45OTgtNC40NDguMTE5LS41LjE5LS45OTkuMTktMS40OTggMC0zLjQwMS0yLjc1OS01Ljk0Ny01Ljk0Ni01Ljk0Ny0uNjQyIDAtMS4yNi4wOTUtMS44OC4zMUE1Ljk2MiA1Ljk2MiAwIDAwMTAuMjA1IDBhNS45NDcgNS45NDcgMCAwMC01LjgyNyA0Ljc1N0MxLjcxMyA1LjQ0NyAwIDcuOTQ1IDAgMTAuNDljMCAxLjY2Ni43MTMgMy4yODMgMS45OTggNC40NDgtLjExOS41LS4xOSAxLS4xOSAxLjQ5OSAwIDMuNDAxIDIuNzU5IDUuOTQ2IDUuOTQ2IDUuOTQ2LjY0MiAwIDEuMjYtLjA5NSAxLjg4LS4zMDlhNS45NiA1Ljk2IDAgMDA0LjE2MiAxLjcxM3oiLz48L3N2Zz4=","data:image/svg+xml;base64,PHN2ZyByb2xlPSJpbWciIHZpZXdCb3g9IjAgMCAyNCAyNCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIiBmaWxsPSIjQzlDREQxIj48dGl0bGU+Q2xhdWRlPC90aXRsZT48cGF0aCBkPSJtNC43MTQ0IDE1Ljk1NTUgNC43MTc0LTIuNjQ3MS4wNzktLjIzMDctLjA3OS0uMTI3NWgtLjIzMDdsLS43ODkzLS4wNDg2LTIuNjk1Ni0uMDcyOS0yLjMzNzUtLjA5NzEtMi4yNjQ2LS4xMjE0LS41NzA3LS4xMjE1LS41MzQzLS43MDQyLjA1NDYtLjM1MjIuNDc5Ny0uMzIxOC42ODYuMDYwOCAxLjUxNzkuMTAzMiAyLjI3NjcuMTU3OCAxLjY1MTQuMDk3MiAyLjQ0NjguMjU1aC4zODg2bC4wNTQ2LS4xNTc5LS4xMzM2LS4wOTcxLS4xMDMyLS4wOTcyTDYuOTczIDkuODM1NmwtMi41NS0xLjY4NzktMS4zMzU2LS45NzE0LS43MjI1LS40OTE4LS4zNjQzLS40NjE0LS4xNTc4LTEuMDA3OC42NTU3LS43MjI1Ljg4MDMuMDYwNy4yMjQ2LjA2MDcuODkyNS42ODYgMS45MDY0IDEuNDc1NCAyLjQ4OTMgMS44MzM2LjM2NDMuMzAzNS4xNDU3LS4xMDMyLjAxODItLjA3MjgtLjE2NC0uMjczMy0xLjM1MzktMi40NDY3LTEuNDQ1LTIuNDg5My0uNjQzNS0xLjAzMi0uMTctLjYxOTRjLS4wNjA3LS4yNTUtLjEwMzItLjQ2NzQtLjEwMzItLjcyODVMNi4yODcuMTMzNSA2LjY5OTcgMGwuOTk1Ny4xMzM2LjQxOS4zNjQyLjYxOTIgMS40MTQ3IDEuMDAxOCAyLjIyODIgMS41NTQzIDMuMDI5Ni40NTUzLjg5ODUuMjQyOS44MzE4LjA5MS4yNTVoLjE1Nzl2LS4xNDU3bC4xMjc1LTEuNzA2LjIzNjgtMi4wOTQ3LjIzMDctMi42OTU3LjA3ODktLjc1ODkuMzc2NC0uOTEwNy43NDY4LS40OTE4LjU4MjguMjc5My40Nzk3LjY4Ni0uMDY2OC40NDMzLS4yODUzIDEuODUxNy0uNTU4NiAyLjkwMjEtLjM2NDMgMS45NDI5aC4yMTI1bC4yNDI5LS4yNDI5Ljk4MzUtMS4zMDUzIDEuNjUxNC0yLjA2NDMuNzI4Ni0uODE5Ni44NS0uOTA0Ni41NDY0LS40MzExaDEuMDMyMWwuNzU5IDEuMTI5My0uMzQgMS4xNjU3LTEuMDYyNSAxLjM0NzgtLjg4MDQgMS4xNDE0LTEuMjYyOCAxLjctLjc4OTMgMS4zNi4wNzI5LjEwOTMuMTg4Mi0uMDE4MyAyLjg1MzUtLjYwNyAxLjU0MjEtLjI3OTQgMS44Mzk2LS4zMTU3LjgzMTguMzg4Ni4wOTEuMzk0Ni0uMzI3OC44MDc1LTEuOTY3LjQ4NTctMi4zMDcyLjQ2MTQtMy40MzY0LjgxMzYtLjA0MjUuMDMwNC4wNDg2LjA2MDcgMS41NDgyLjE0NTcuNjYxOC4wMzY0aDEuNjIxbDMuMDE3NS4yMjQ3Ljc4OTIuNTIyLjQ3MzYuNjM3Ni0uMDc5LjQ4NTctMS4yMTQyLjYxOTMtMS42MzkzLS4zODg2LTMuODI1LS45MTA3LTEuMzExMy0uMzI3OWgtLjE4MjJ2LjEwOTNsMS4wOTI5IDEuMDY4NiAyLjAwMzUgMS44MDkyIDIuNTA3NSAyLjMzMTQuMTI3NS41NzY4LS4zMjE4LjQ1NTQtLjM0LS4wNDg2LTIuMjAzOS0xLjY1NzUtLjg1LS43NDY4LTEuOTI0Ni0xLjYyMWgtLjEyNzV2LjE3bC40NDMyLjY0OTYgMi4zNDM2IDMuNTIxNC4xMjE0IDEuMDgwNy0uMTcuMzUyMS0uNjA3MS4yMTI1LS42Njc5LS4xMjE0LTEuMzcyMS0xLjkyNDZMMTQuMzggMTcuOTU5bC0xLjE0MTQtMS45NDI4LS4xMzk3LjA3OS0uNjc0IDcuMjU1Mi0uMzE1Ni4zNzAzLS43Mjg2LjI3OTMtLjYwNzEtLjQ2MTQtLjMyMTgtLjc0NjguMzIxOC0xLjQ3NTMuMzg4Ni0xLjkyNDYuMzE1Ny0xLjUzLjI4NTMtMS45MDA0LjE3LS42MzE0LS4wMTIxLS4wNDI1LS4xMzk3LjAxODItMS40MzI4IDEuOTY3Mi0yLjE3OTYgMi45NDQ2LTEuNzI0MyAxLjg0NTYtLjQxMjguMTY0LS43MTY0LS4zNzA0LjA2NjctLjY2MTguNDAwOC0uNTg4OSAyLjM4Ni0zLjAzNTcgMS40Mzg5LTEuODgyLjkyOS0xLjA4NjgtLjAwNjItLjE1NzloLS4wNTQ2bC02LjMzODUgNC4xMTY0LTEuMTI5My4xNDU3LS40ODU3LS40NTU0LjA2MDgtLjc0NjcuMjMwNy0uMjQyOSAxLjkwNjQtMS4zMTE0WiIvPjwvc3ZnPg==","data:image/svg+xml;base64,PHN2ZyByb2xlPSJpbWciIHZpZXdCb3g9IjAgMCAyNCAyNCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIiBmaWxsPSIjQzlDREQxIj48dGl0bGU+R2VtaW5pPC90aXRsZT48cGF0aCBkPSJNMjAuNjE2IDEwLjgzNWExNC4xNDcgMTQuMTQ3IDAgMDEtNC40NS0zLjAwMSAxNC4xMTEgMTQuMTExIDAgMDEtMy42NzgtNi40NTIuNTAzLjUwMyAwIDAwLS45NzUgMCAxNC4xMzQgMTQuMTM0IDAgMDEtMy42NzkgNi40NTIgMTQuMTU1IDE0LjE1NSAwIDAxLTQuNDUgMy4wMDFjLS42NS4yOC0xLjMxOC41MDUtMi4wMDIuNjc4YS41MDIuNTAyIDAgMDAwIC45NzVjLjY4NC4xNzIgMS4zNS4zOTcgMi4wMDIuNjc3YTE0LjE0NyAxNC4xNDcgMCAwMTQuNDUgMy4wMDEgMTQuMTEyIDE0LjExMiAwIDAxMy42NzkgNi40NTMuNTAyLjUwMiAwIDAwLjk3NSAwYy4xNzItLjY4NS4zOTctMS4zNTEuNjc3LTIuMDAzYTE0LjE0NSAxNC4xNDUgMCAwMTMuMDAxLTQuNDUgMTQuMTEzIDE0LjExMyAwIDAxNi40NTMtMy42NzguNTAzLjUwMyAwIDAwMC0uOTc1IDEzLjI0NSAxMy4yNDUgMCAwMS0yLjAwMy0uNjc4eiIvPjwvc3ZnPg==","data:image/svg+xml;base64,PHN2ZyByb2xlPSJpbWciIHZpZXdCb3g9IjAgMCAyNCAyNCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIiBmaWxsPSIjQzlDREQxIj48dGl0bGU+bjhuPC90aXRsZT48cGF0aCBkPSJNMjEuNDczNyA1LjY4NDJjLTEuMTc3MiAwLTIuMTY2My44MDUxLTIuNDQ2OCAxLjg5NDdoLTIuODk1NWMtMS4yMzUgMC0yLjI4OS44OTMtMi40OTIgMi4xMTFsLS4xMDM4LjYyM2ExLjI2MyAxLjI2MyAwIDAgMS0xLjI0NiAxLjA1NTVIMTEuMjg5Yy0uMjgwNS0xLjA4OTYtMS4yNjk2LTEuODk0Ny0yLjQ0NjgtMS44OTQ3cy0yLjE2NjMuODA1MS0yLjQ0NjcgMS44OTQ3SDQuOTczYy0uMjgwNS0xLjA4OTYtMS4yNjk2LTEuODk0Ny0yLjQ0NjgtMS44OTQ3QzEuMTMxMSA5LjQ3MzcgMCAxMC42MDQ3IDAgMTJzMS4xMzEgMi41MjYzIDIuNTI2MyAyLjUyNjNjMS4xNzcyIDAgMi4xNjYzLS44MDUxIDIuNDQ2OC0xLjg5NDdoMS40MjIzYy4yODA0IDEuMDg5NiAxLjI2OTYgMS44OTQ3IDIuNDQ2NyAxLjg5NDcgMS4xNzcyIDAgMi4xNjYzLS44MDUxIDIuNDQ2OC0xLjg5NDdoMS4wMDA4YTEuMjYzIDEuMjYzIDAgMCAxIDEuMjQ1OSAxLjA1NTVsLjEwMzguNjIzYy4yMDMgMS4yMTggMS4yNTcgMi4xMTEgMi40OTIgMi4xMTFoLjM2OTJjLjI4MDQgMS4wODk1IDEuMjY5NiAxLjg5NDcgMi40NDY4IDEuODk0NyAxLjM5NTIgMCAyLjUyNjMtMS4xMzEgMi41MjYzLTIuNTI2M3MtMS4xMzEtMi41MjYzLTIuNTI2My0yLjUyNjNjLTEuMTc3MiAwLTIuMTY2NC44MDUtMi40NDY4IDEuODk0N2gtLjM2OTJhMS4yNjMgMS4yNjMgMCAwIDEtMS4yNDYtMS4wNTU1bC0uMTAzNy0uNjIzQTIuNTIgMi41MiAwIDAgMCAxMy45NjA3IDEyYTIuNTIgMi41MiAwIDAgMCAuODIxLTEuNDc5NGwuMTAzOC0uNjIzYTEuMjYzIDEuMjYzIDAgMCAxIDEuMjQ1OS0xLjA1NTVoMi44OTU1Yy4yODA1IDEuMDg5NiAxLjI2OTYgMS44OTQ3IDIuNDQ2OCAxLjg5NDcgMS4zOTUyIDAgMi41MjYzLTEuMTMxIDIuNTI2My0yLjUyNjNzLTEuMTMxLTIuNTI2My0yLjUyNjMtMi41MjYzbTAgMS4yNjMyYTEuMjYzIDEuMjYzIDAgMCAxIDEuMjYzMSAxLjI2MzEgMS4yNjMgMS4yNjMgMCAwIDEtMS4yNjMxIDEuMjYzMiAxLjI2MyAxLjI2MyAwIDAgMS0xLjI2MzItMS4yNjMyIDEuMjYzIDEuMjYzIDAgMCAxIDEuMjYzMi0xLjI2MzFNMi41MjYzIDEwLjczNjhBMS4yNjMgMS4yNjMgMCAwIDEgMy43ODk1IDEyYTEuMjYzIDEuMjYzIDAgMCAxLTEuMjYzMiAxLjI2MzJBMS4yNjMgMS4yNjMgMCAwIDEgMS4yNjMyIDEyYTEuMjYzIDEuMjYzIDAgMCAxIDEuMjYzMS0xLjI2MzJtNi4zMTU4IDBBMS4yNjMgMS4yNjMgMCAwIDEgMTAuMTA1MyAxMmExLjI2MyAxLjI2MyAwIDAgMS0xLjI2MzIgMS4yNjMyQTEuMjYzIDEuMjYzIDAgMCAxIDcuNTc5IDEyYTEuMjYzIDEuMjYzIDAgMCAxIDEuMjYzMi0xLjI2MzJtMTAuMTA1MyAzLjc4OTVhMS4yNjMgMS4yNjMgMCAwIDEgMS4yNjMxIDEuMjYzMiAxLjI2MyAxLjI2MyAwIDAgMS0xLjI2MzEgMS4yNjMxIDEuMjYzIDEuMjYzIDAgMCAxLTEuMjYzMi0xLjI2MzEgMS4yNjMgMS4yNjMgMCAwIDEgMS4yNjMyLTEuMjYzMiIvPjwvc3ZnPg==","data:image/svg+xml;base64,PHN2ZyByb2xlPSJpbWciIHZpZXdCb3g9IjAgMCAyNCAyNCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIiBmaWxsPSIjQzlDREQxIj48dGl0bGU+R2l0SHViPC90aXRsZT48cGF0aCBkPSJNMTIgLjI5N2MtNi42MyAwLTEyIDUuMzczLTEyIDEyIDAgNS4zMDMgMy40MzggOS44IDguMjA1IDExLjM4NS42LjExMy44Mi0uMjU4LjgyLS41NzcgMC0uMjg1LS4wMS0xLjA0LS4wMTUtMi4wNC0zLjMzOC43MjQtNC4wNDItMS42MS00LjA0Mi0xLjYxQzQuNDIyIDE4LjA3IDMuNjMzIDE3LjcgMy42MzMgMTcuN2MtMS4wODctLjc0NC4wODQtLjcyOS4wODQtLjcyOSAxLjIwNS4wODQgMS44MzggMS4yMzYgMS44MzggMS4yMzYgMS4wNyAxLjgzNSAyLjgwOSAxLjMwNSAzLjQ5NS45OTguMTA4LS43NzYuNDE3LTEuMzA1Ljc2LTEuNjA1LTIuNjY1LS4zLTUuNDY2LTEuMzMyLTUuNDY2LTUuOTMgMC0xLjMxLjQ2NS0yLjM4IDEuMjM1LTMuMjItLjEzNS0uMzAzLS41NC0xLjUyMy4xMDUtMy4xNzYgMCAwIDEuMDA1LS4zMjIgMy4zIDEuMjMuOTYtLjI2NyAxLjk4LS4zOTkgMy0uNDA1IDEuMDIuMDA2IDIuMDQuMTM4IDMgLjQwNSAyLjI4LTEuNTUyIDMuMjg1LTEuMjMgMy4yODUtMS4yMy42NDUgMS42NTMuMjQgMi44NzMuMTIgMy4xNzYuNzY1Ljg0IDEuMjMgMS45MSAxLjIzIDMuMjIgMCA0LjYxLTIuODA1IDUuNjI1LTUuNDc1IDUuOTIuNDIuMzYuODEgMS4wOTYuODEgMi4yMiAwIDEuNjA2LS4wMTUgMi44OTYtLjAxNSAzLjI4NiAwIC4zMTUuMjEuNjkuODI1LjU3QzIwLjU2NSAyMi4wOTIgMjQgMTcuNTkyIDI0IDEyLjI5N2MwLTYuNjI3LTUuMzczLTEyLTEyLTEyIi8+PC9zdmc+","data:image/svg+xml;base64,PHN2ZyByb2xlPSJpbWciIHZpZXdCb3g9IjAgMCAyNCAyNCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIiBmaWxsPSIjQzlDREQxIj48dGl0bGU+R21haWw8L3RpdGxlPjxwYXRoIGQ9Ik0yNCA1LjQ1N3YxMy45MDljMCAuOTA0LS43MzIgMS42MzYtMS42MzYgMS42MzZoLTMuODE5VjExLjczTDEyIDE2LjY0bC02LjU0NS00LjkxdjkuMjczSDEuNjM2QTEuNjM2IDEuNjM2IDAgMCAxIDAgMTkuMzY2VjUuNDU3YzAtMi4wMjMgMi4zMDktMy4xNzggMy45MjctMS45NjRMNS40NTUgNC42NCAxMiA5LjU0OGw2LjU0NS00LjkxIDEuNTI4LTEuMTQ1QzIxLjY5IDIuMjggMjQgMy40MzQgMjQgNS40NTd6Ii8+PC9zdmc+","data:image/svg+xml;base64,PHN2ZyByb2xlPSJpbWciIHZpZXdCb3g9IjAgMCAyNCAyNCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIiBmaWxsPSIjQzlDREQxIj48dGl0bGU+TWFrZTwvdGl0bGU+PHBhdGggZD0iTTEzLjM4IDMuNDk4Yy0uMjcgMC0uNTExLjE5LS41NjYuNDY1TDkuODUgMTguOTg2YS41NzguNTc4IDAgMCAwIC40NTMuNjc4bDQuMDk1LjgyNmEuNTguNTggMCAwIDAgLjY4Mi0uNDU1bDIuOTYzLTE1LjAyMWEuNTc4LjU3OCAwIDAgMC0uNDUzLS42NzhsLTQuMDk2LS44MjZhLjU4OS41ODkgMCAwIDAtLjExMy0uMDEyem0tNS44NzYuMDk4YS41NzYuNTc2IDAgMCAwLS41MTYuMzE4TC4wNjIgMTcuNjk3YS41NzUuNTc1IDAgMCAwIC4yNTYuNzc0bDMuNzMzIDEuODc3YS41NzguNTc4IDAgMCAwIC43NzUtLjI1OGw2LjkyNi0xMy43ODFhLjU3Ny41NzcgMCAwIDAtLjI1Ni0uNzc2TDcuNzYyIDMuNjU4YS41NzEuNTcxIDAgMCAwLS4yNTgtLjA2MnptMTEuNzQuMTE1YS41NzYuNTc2IDAgMCAwLS41NzYuNTc2djE1LjQyNmMwIC4zMTguMjU4LjU3OC41NzYuNTc4aDQuMTc4YS41OC41OCAwIDAgMCAuNTc4LS41NzhWNC4yODdhLjU3OC41NzggMCAwIDAtLjU3OC0uNTc2WiIvPjwvc3ZnPg==","data:image/svg+xml;base64,PHN2ZyByb2xlPSJpbWciIHZpZXdCb3g9IjAgMCAyNCAyNCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIiBmaWxsPSIjQzlDREQxIj48dGl0bGU+VHdpbGlvPC90aXRsZT48cGF0aCBkPSJNMTIgMEM1LjM4MS0uMDA4LjAwOCA1LjM1MiAwIDExLjk3MVYxMmMwIDYuNjQgNS4zNTkgMTIgMTIgMTIgNi42NCAwIDEyLTUuMzYgMTItMTIgMC02LjY0MS01LjM2LTEyLTEyLTEyem0wIDIwLjgwMWMtNC44NDYuMDE1LTguNzg2LTMuOTA0LTguODAxLTguNzVWMTJjLS4wMTQtNC44NDYgMy45MDQtOC43ODYgOC43NS04LjgwMUgxMmM0Ljg0Ny0uMDE0IDguNzg2IDMuOTA0IDguODAxIDguNzVWMTJjLjAxNSA0Ljg0Ny0zLjkwNCA4Ljc4Ni04Ljc1IDguODAxSDEyem01LjQ0LTExLjc2YzAgMS4zNTktMS4xMiAyLjQ3OS0yLjQ4MSAyLjQ3OS0xLjM2Ni0uMDA3LTIuNDcyLTEuMTEzLTIuNDc5LTIuNDc5IDAtMS4zNjEgMS4xMi0yLjQ4MSAyLjQ3OS0yLjQ4MSAxLjM2MSAwIDIuNDgxIDEuMTIgMi40ODEgMi40ODF6bTAgNS45MTljMCAxLjM2LTEuMTIgMi40OC0yLjQ4MSAyLjQ4LTEuMzY3LS4wMDgtMi40NzMtMS4xMTQtMi40NzktMi40OCAwLTEuMzU5IDEuMTItMi40NzkgMi40NzktMi40NzkgMS4zNjEtLjAwMSAyLjQ4MSAxLjEyIDIuNDgxIDIuNDc5em0tNS45MTkgMGMwIDEuMzYtMS4xMiAyLjQ4LTIuNDc5IDIuNDgtMS4zNjgtLjAwNy0yLjQ3NS0xLjExMy0yLjQ4MS0yLjQ4IDAtMS4zNTkgMS4xMi0yLjQ3OSAyLjQ4MS0yLjQ3OSAxLjM1OC0uMDAxIDIuNDc5IDEuMTIgMi40NzkgMi40Nzl6bTAtNS45MTljMCAxLjM1OS0xLjEyIDIuNDc5LTIuNDc5IDIuNDc5LTEuMzY3LS4wMDctMi40NzUtMS4xMTItMi40ODEtMi40NzkgMC0xLjM2MSAxLjEyLTIuNDgxIDIuNDgxLTIuNDgxIDEuMzU4IDAgMi40NzkgMS4xMiAyLjQ3OSAyLjQ4MXoiLz48L3N2Zz4=","data:image/svg+xml;base64,PHN2ZyByb2xlPSJpbWciIHZpZXdCb3g9IjAgMCAyNCAyNCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIiBmaWxsPSIjQzlDREQxIj48dGl0bGU+VmVyY2VsPC90aXRsZT48cGF0aCBkPSJtMTIgMS42MDggMTIgMjAuNzg0SDBaIi8+PC9zdmc+","data:image/svg+xml;base64,PHN2ZyByb2xlPSJpbWciIHZpZXdCb3g9IjAgMCAyNCAyNCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIiBmaWxsPSIjQzlDREQxIj48dGl0bGU+WmFwaWVyPC90aXRsZT48cGF0aCBkPSJNNC4xNTcgMEE0LjE1MSA0LjE1MSAwIDAgMCAwIDQuMTYxdjE1LjY3OEE0LjE1MSA0LjE1MSAwIDAgMCA0LjE1NyAyNGgxNS42ODJBNC4xNTIgNC4xNTIgMCAwIDAgMjQgMTkuODM5VjQuMTYxQTQuMTUyIDQuMTUyIDAgMCAwIDE5LjgzOSAwSDQuMTU3Wm0xMC42MSA4Ljc2MWguMDNhLjU3Ny41NzcgMCAwIDEgLjIzLjAzOC41ODUuNTg1IDAgMCAxIC4yMDEuMTI0LjYzLjYzIDAgMCAxIC4xNjIuNDMxLjYxMi42MTIgMCAwIDEtLjE2Mi40MzUuNTguNTggMCAwIDEtLjIwMS4xMjguNTguNTggMCAwIDEtLjIzLjA0Mi41MjkuNTI5IDAgMCAxLS4yMzUtLjA0Mi41ODUuNTg1IDAgMCAxLS4zMzItLjMyOC41NTkuNTU5IDAgMCAxLS4wMzgtLjIzNS42MTMuNjEzIDAgMCAxIC4xNy0uNDMxLjU5LjU5IDAgMCAxIC40MDUtLjE2MlptMi44NTMgMS41NzJjLjAzLjAwNC4wNjEuMDA0LjA5NS4wMDQuMzI1LS4wMTEuNjQ2LjA2NC45MzcuMjE5LjIzOC4xNDQuNDMxLjM1NS41NTIuNjA5LjEyOC4yNzkuMTg5LjU4Mi4xODUuODg4di4xOTNhMiAyIDAgMCAxIDAgLjIxOWgtMi40OThjLjAwMy4yMjcuMDc1LjQ1LjIwNC42NDJhLjc4Ljc4IDAgMCAwIC42NDYuMjY1LjcxNC43MTQgMCAwIDAgLjQ4NC0uMTM2LjY0Mi42NDIgMCAwIDAgLjIzLS4zMThsLjkxNS4yNTdhMS4zOTggMS4zOTggMCAwIDEtLjI4LjUzN2MtLjE0LjE1OS0uMzIxLjI4NC0uNTIxLjM1NWEyLjIzNCAyLjIzNCAwIDAgMS0uODM2LjEzNiAxLjkyMyAxLjkyMyAwIDAgMS0xLjAwMS0uMjQ1IDEuNjE4IDEuNjE4IDAgMCAxLS42NjUtLjcwMyAyLjIyMSAyLjIyMSAwIDAgMS0uMjI3LTEuMDM2IDEuOTUgMS45NSAwIDAgMSAuNDgtMS4zOTggMS45IDEuOSAwIDAgMSAxLjMtLjQ4OFptLTkuNjA3LjAyM2MuMTYyLjAwNC4zMjUuMDI2LjQ4LjA3OS4yMDcuMDY1LjQuMTc0LjU2My4zMTQuMjYuMzAyLjM5My42OTIuMzY2IDEuMDg4djIuMjc2SDguNTNsLS4xMDktLjcxMWgtLjA2NWMtLjA2NC4xNjMtLjE1NS4zMS0uMjcyLjQzOWExLjEyMiAxLjEyMiAwIDAgMS0uMzc0LjI2NCAxLjAyMyAxLjAyMyAwIDAgMS0uNDUzLjA4MyAxLjMzNCAxLjMzNCAwIDAgMS0uODY2LS4yNjQuOTY1Ljk2NSAwIDAgMS0uMzI5LS44MDEuOTkzLjk5MyAwIDAgMSAuMDc2LS40MzEgMS4wMiAxLjAyIDAgMCAxIC4yNDItLjM2MyAxLjQ3OCAxLjQ3OCAwIDAgMSAxLjA0My0uMzAzaC45NTJ2LS4xODFhLjY5Ni42OTYgMCAwIDAtLjEzNi0uNDU0LjU1My41NTMgMCAwIDAtLjQzOC0uMTU0LjY5NS42OTUgMCAwIDAtLjM3OC4wODYuNDguNDggMCAwIDAtLjE5My4yNTRsLS45OS0uMTQ0YTEuMjYgMS4yNiAwIDAgMSAuMjU3LS41NjNjLjE0LS4xNzQuMzIxLS4zMDIuNTMzLS4zNzguMjYxLS4wOTEuNTQtLjEzNi44Mi0uMTI5LjA1My0uMDAzLjEwNi0uMDA3LjE2My0uMDA3Wm00LjM4NC4wMDdjLjE3NCAwIC4zNDcuMDM4LjUwNi4xMTQuMTgyLjA4My4zNC4yMTEuNDU4LjM3NC4yNTcuNDIzLjM3Ny45MTEuMzUxIDEuNDA2YTIuNTMgMi41MyAwIDAgMS0uMzU1IDEuNDQ4IDEuMTQ4IDEuMTQ4IDAgMCAxLTEuMDA5LjUxN2MtLjIwNCAwLS40MDEtLjA0NS0uNTgyLS4xMzZhMS4wNTIgMS4wNTIgMCAwIDEtLjQ4LS40NTcgMS4yOTggMS4yOTggMCAwIDEtLjExNC0uMjM0aC0uMDQ1bC4wMDQgMS43ODRoLTEuMDU5di00LjcxM2guOTA0bC4xMTcuODA1aC4wNTdjLjA2OC0uMjA4LjE3Ny0uNDAxLjMyOC0uNTZhMS4xMjkgMS4xMjkgMCAwIDEgLjg0My0uMzQ0aC4wNzZ2LS4wMDRabTcuNTU5LjA4NGguOTAzbC4xMTMuODA1aC4wNTNhMS4zNyAxLjM3IDAgMCAxIC4yMzUtLjQ4NC44MTMuODEzIDAgMCAxIC4zMTMtLjI0Mi44Mi44MiAwIDAgMSAuMzktLjA3NmguMjM0djEuMDUxaC0uNDAxYS42NjIuNjYyIDAgMCAwLS4zMTMuMDA4LjYyMy42MjMgMCAwIDAtLjI3Mi4xNTUuNjYzLjY2MyAwIDAgMC0uMTc0LjI2LjY4My42ODMgMCAwIDAtLjAyNy4zMTR2MS44NzVoLTEuMDU0di0zLjY2NlptLTE3LjUxNS4wMDNoMy4yNjJ2Ljg5NkwzLjczIDEzLjEwNGwuMDM0LjExM2gxLjk3M2wuMDQyLjlIMi40di0uOWwxLjkzMS0xLjc1NC0uMDQ1LS4xMTdIMi40NDF2LS44OTZabTExLjgxNSAwaDEuMDU1djMuNjU5aC0xLjA1NVYxMC40NVptMy40NDMuNjg0LjAxOS4wMTZhLjY5LjY5IDAgMCAwLS4zNTEuMDQ1Ljc1Ni43NTYgMCAwIDAtLjI4Ny4yMDRjLS4xMS4xNTUtLjE3NC4zMzYtLjE4OS41MjJoMS41NDVjLS4wMzQtLjUyNi0uMjU3LS43ODctLjc0LS43ODdoLjAwM1ptLTUuNzE4LjE2M2MtLjAyNiAwLS4wNTcgMC0uMDgzLjAwNGEuNzguNzggMCAwIDAtLjMxLjA1My43NDYuNzQ2IDAgMCAwLS4yNTcuMTg5IDEuMDE2IDEuMDE2IDAgMCAwLS4yMDQuNjk1di4wNjRjLS4wMTUuMjU3LjA1Ny41MDcuMjA0LjcxMWEuNjM0LjYzNCAwIDAgMCAuMjUzLjE5Ni42MzguNjM4IDAgMCAwIC4zMTQuMDYxLjY0NC42NDQgMCAwIDAgLjU3OC0uMjY1Yy4xNC0uMjIzLjIwNC0uNDguMTg5LS43NGExLjIxNiAxLjIxNiAwIDAgMC0uMTgxLS43MTEuNjc3LjY3NyAwIDAgMC0uNTAzLS4yNTdabS00LjUwOSAxLjI2NmEuNDY0LjQ2NCAwIDAgMC0uMjY4LjEwMi4zNzMuMzczIDAgMCAwLS4xMTQuMjc2YzAgLjA1My4wMDguMTA2LjAyNy4xNTVhLjM3NS4zNzUgMCAwIDAgLjA4Ny4xMzIuNTc2LjU3NiAwIDAgMCAuMzk3LjExdi4wMDRhLjg2My44NjMgMCAwIDAgLjU2My0uMTgyLjU3My41NzMgMCAwIDAgLjIxMS0uNDU3di0uMTRoLS45MDNaIi8+PC9zdmc+","data:image/svg+xml;base64,PHN2ZyByb2xlPSJpbWciIHZpZXdCb3g9IjAgMCAyNCAyNCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48dGl0bGU+VGVsZWdyYW08L3RpdGxlPjxwYXRoIGQ9Ik0xMS45NDQgMEExMiAxMiAwIDAgMCAwIDEyYTEyIDEyIDAgMCAwIDEyIDEyIDEyIDEyIDAgMCAwIDEyLTEyQTEyIDEyIDAgMCAwIDEyIDBhMTIgMTIgMCAwIDAtLjA1NiAwem00Ljk2MiA3LjIyNGMuMS0uMDAyLjMyMS4wMjMuNDY1LjE0YS41MDYuNTA2IDAgMCAxIC4xNzEuMzI1Yy4wMTYuMDkzLjAzNi4zMDYuMDIuNDcyLS4xOCAxLjg5OC0uOTYyIDYuNTAyLTEuMzYgOC42MjctLjE2OC45LS40OTkgMS4yMDEtLjgyIDEuMjMtLjY5Ni4wNjUtMS4yMjUtLjQ2LTEuOS0uOTAyLTEuMDU2LS42OTMtMS42NTMtMS4xMjQtMi42NzgtMS44LTEuMTg1LS43OC0uNDE3LTEuMjEuMjU4LTEuOTEuMTc3LS4xODQgMy4yNDctMi45NzcgMy4zMDctMy4yMy4wMDctLjAzMi4wMTQtLjE1LS4wNTYtLjIxMnMtLjE3NC0uMDQxLS4yNDktLjAyNGMtLjEwNi4wMjQtMS43OTMgMS4xNC01LjA2MSAzLjM0NS0uNDguMzMtLjkxMy40OS0xLjMwMi40OC0uNDI4LS4wMDgtMS4yNTItLjI0MS0xLjg2NS0uNDQtLjc1Mi0uMjQ1LTEuMzQ5LS4zNzQtMS4yOTctLjc4OS4wMjctLjIxNi4zMjUtLjQzNy44OTMtLjY2MyAzLjQ5OC0xLjUyNCA1LjgzLTIuNTI5IDYuOTk4LTMuMDE0IDMuMzMyLTEuMzg2IDQuMDI1LTEuNjI3IDQuNDc2LTEuNjM1eiIvPjwvc3ZnPg0K","data:image/svg+xml;base64,PHN2ZyByb2xlPSJpbWciIHZpZXdCb3g9IjAgMCAyNCAyNCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48dGl0bGU+Q2xvdWRmbGFyZTwvdGl0bGU+PHBhdGggZD0iTTE2LjUwODggMTYuODQ0N2MuMTQ3NS0uNTA2OC4wOTA4LS45NzA3LS4xNTUzLTEuMzE1NC0uMjI0Ni0uMzE2NC0uNjA0NS0uNDk5LTEuMDYxNS0uNTIwNWwtOC42NTkyLS4xMTIzYS4xNTU5LjE1NTkgMCAwIDEtLjEzMzMtLjA3MTNjLS4wMjgzLS4wNDItLjAzNTEtLjA5ODYtLjAyMS0uMTU1My4wMjc4LS4wODQuMTEyMy0uMTQ4NC4yMDM2LS4xNTYybDguNzM1OS0uMTEyM2MxLjAzNTEtLjA0ODkgMi4xNjAxLS44ODY4IDIuNTUzNy0xLjkxMzZsLjQ5OS0xLjMwMTNjLjAyMTUtLjA1NjEuMDI5My0uMTEyOC4wMTQ3LS4xNjgtLjU2MjUtMi41NDYzLTIuODM1LTQuNDQ1My01LjU0OTktNC40NDUzLTIuNTAzOSAwLTQuNjI4NCAxLjYxNzctNS4zODc2IDMuODYxNC0uNDkyNy0uMzY1OC0xLjExODctLjU2MjUtMS43OTQtLjQ5OS0xLjIwMjYuMTE5LTIuMTY2NSAxLjA4My0yLjI4NjEgMi4yODU2LS4wMjgzLjMxLS4wMDY5LjYxMjguMDYzNS44OTRDMS41NjgzIDEzLjE3MSAwIDE0Ljc3NTQgMCAxNi43NTJjMCAuMTc0OC4wMTQyLjM1MTUuMDM1Mi41MjczLjAxNDEuMDgzLjA4NDQuMTQ3NS4xNjg5LjE0NzVoMTUuOTgxNGMuMDkwOSAwIC4xNzU4LS4wNjQ1LjIwMzItLjE1NTNsLjEyLS40MjY4em0yLjc1NjgtNS41NjM0Yy0uMDc3MSAwLS4xNjExIDAtLjIzODMuMDExMi0uMDU2NiAwLS4xMDU0LjA0MTUtLjEyNy4wOTc2bC0uMzM3OCAxLjE3NDRjLS4xNDc1LjUwNjgtLjA5MTguOTcwNy4xNTQzIDEuMzE2NC4yMjU2LjMxNjQuNjA1NS40OTggMS4wNjI1LjUxOTVsMS44NDM3LjExMzNjLjA1NTcgMCAuMTA1NS4wMjYzLjEzMjkuMDcwMy4wMjgzLjA0My4wMzUxLjEwNzQuMDIxNC4xNTYyLS4wMjgzLjA4NC0uMTEzMi4xNDg1LS4yMDQuMTU1M2wtMS45MjEuMTEyM2MtMS4wNDEuMDQ4OC0yLjE1ODIuODg2Ny0yLjU1MjcgMS45MTRsLS4xNDA2LjM1ODVjLS4wMjgzLjA3MTMuMDIxNS4xNDE2LjA5ODYuMTQxNmg2LjU5NzdjLjA3NzEgMCAuMTQ3NC0uMDQ4OS4xNjktLjEyNi4xMTIyLS40MDgyLjE3NTctLjgzNy4xNzU3LTEuMjgwMyAwLTIuNjAyNS0yLjEyNS00LjcyNy00LjczNDQtNC43MjciLz48L3N2Zz4NCg=="]}
document.documentElement.lang=tr('ru','en')
document.documentElement.classList.add('js')
const assetRoot=new URL('.',document.currentScript.src)
$('.wordmark img').src=$('.mast .proai-logo-r341__static').src
const {sin,cos,min,max,abs,pow,sqrt,hypot,exp,PI}=Math,TAU=PI*2
const reduced=matchMedia('(prefers-reduced-motion: reduce)'),port=matchMedia('(max-width:760px) and (orientation:portrait),(max-width:560px)')
let quiet=reduced.matches,paused=quiet,small=port.matches,ctx,w,h,t=0,dt=.03,D=1,px=.5,py=.5,addons=null,rigReady=false,rigFailed=false,gateOwner=null,lastFr=0,lastYaw=null
const warm=i=>i?.complete&&i.naturalWidth
const sections=$$('main section:not(#start)'),ids=sections.map(s=>s.id),dirty=new Set(ids)
const timeline=Object.fromEntries(ids.map(id=>[id,{q:0,since:null,last:0,painted:false,done:false,shown:false,phase:'',visible:false,stamp:0}]))
const panels=sections.map((el,i)=>({el,id:el.id,art:el.querySelector('.art'),caption:el.querySelector('figcaption')}))
let pano=null,isWidePhone=false
const areas=tr(['Проект','Финансы','Клиенты','Сервис'],['Project','Finance','Customers','Service'])
$('#departments').innerHTML=areas.map(v=>'<span>'+v+'</span>').join('')
for(let sel of ['#rigTitle','#auditBottom'])$(sel).setAttribute('aria-live','polite')
function redraw(...names){for(const n of names)dirty.add(n);wake()}
function annotate(s,type){if(s.phase!==type){s.phase=type;document.getElementById(s.id).dataset.phase=type}}
function highlight(sel,i){$$(sel+' span').forEach((el,j)=>el.classList.toggle('current',i===j))}

const toggle=$('#menu'),bar=$('#nav'),head=$('header.mast'),dock=$('.dock');let navOpener=null;
const locale35=[...document.querySelectorAll('.switch,#locale,.language')].map(a=>[a,a.classList.contains('language')?$('#locale').getAttribute('href'):a.getAttribute('href')]);const roots35=[...document.querySelectorAll('main [id]')].filter(el=>['core','scope','context','team','cases','run','control','network','proof','rollout','answers','start'].includes(el.id));let lastLocale35=null;function retainLocale(){const cut=innerHeight*.45;let active='';for(const el of roots35){if(el.getBoundingClientRect().top<=cut)active=el.id;else break}if(active==='core')active='';if(active===lastLocale35)return;lastLocale35=active;for(const [el,href] of locale35)el.href=href+(el.classList.contains('language')?'#end':active?'#'+active:'')}function enterNav(e){retainLocale();navOpener=e.currentTarget;bar.toggleAttribute('data-pointer',e.detail>0);if(!bar.open){suspend();if(bar.showModal)bar.showModal();else bar.setAttribute('open','');document.body.classList.add('menu-open');for(const x of [toggle,dock])x.setAttribute('aria-expanded','true');$('#close').focus({preventScroll:true})}}
function exitNav(restore=true){if(!bar.open)return;if(bar.close)bar.close();else bar.removeAttribute('open');document.body.classList.remove('menu-open');for(const x of [toggle,dock])x.setAttribute('aria-expanded','false');if(restore&&navOpener&&navOpener.isConnected)navOpener.focus({preventScroll:true});onMove();invalidate()}
bar.addEventListener('keydown',()=>bar.removeAttribute('data-pointer'),{once:false});toggle.addEventListener('click',enterNav);dock.addEventListener('click',enterNav);$('#close').onclick=()=>exitNav();bar.addEventListener('cancel',e=>{e.preventDefault();exitNav()});bar.addEventListener('click',e=>{if(e.target.closest('a')){exitNav(false);return}if(e.target!==bar)return;const r=bar.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)exitNav()});
const art35=$('.heroArt'),key35=$('.r35-hero-key'),short35=matchMedia('(orientation:landscape) and (max-height:560px) and (max-width:1100px)')
// Frames are transparent renders of this very assembly. Decode a small moving window only.
const compact39=document.createElement('canvas'),filmCtx=compact39.getContext('2d',{alpha:true})
compact39.width=compact39.height=480;compact39.className='orbit'
$('.r35-film span').append(compact39)
const filmBase39="/assets/ai-systems-r40/orbit-",reels39=new Map(),pending39=new Set(),cache39=new Map()
let live39=false,filmError39=false,hold39=null,filmOffset39=0
const filmActive=()=>!filmError39&&((short35.matches&&!live39)||document.body.hasAttribute('data-hero-fallback'))
function compactError39(){
 filmError39=true;art35.classList.add('manual');redraw('core')
}
window.installOrbit39=(part,frames)=>{
 pending39.delete(part);reels39.set(part,frames)
 if(filmActive())redraw('core')
}
// R40: progressive, lossless delivery of the original 576 transparent frames.
async function reel39(part){
 if(reels39.has(part)||pending39.has(part))return
 pending39.add(part)
 const frames=[];reels39.set(part,frames)
 try{
  const res=await fetch(filmBase39+part+'.bin')
  if(!res.ok)throw Error('orbit part')
  let tail=new Uint8Array(),need=0
  function read(bytes){
   const whole=new Uint8Array(tail.length+bytes.length);whole.set(tail);whole.set(bytes,tail.length);let p=0
   while(true){
    if(!need){if(whole.length-p<4)break;need=new DataView(whole.buffer,whole.byteOffset+p,4).getUint32(0,true);p+=4;if(need<12||need>150000)throw Error('orbit size')}
    if(whole.length-p<need)break
    frames.push(whole.slice(p,p+need));p+=need;need=0
    const wanted=timeline.core.wanted;if(filmActive()&&wanted!=null&&Math.floor(wanted/48)===part&&wanted%48===frames.length-1)redraw('core')
    if(frames.length>48)throw Error('orbit count')
   }
   tail=whole.slice(p)
  }
  if(res.body&&res.body.getReader){const stream=res.body.getReader();for(;;){const {value,done}=await stream.read();if(done)break;read(value);if(filmActive()&&!document.hidden)wake()}}
  else read(new Uint8Array(await res.arrayBuffer()))
  if(need||tail.length||frames.length!==48)throw Error('orbit end')
 }catch(e){compactError39()}finally{pending39.delete(part)}
}
function film39(seconds,s){
 const seek=s.sample==null&&s.filmPos40==null||s.filmOffset40!==filmOffset39||s.filmQuiet40!==quiet
 if(seek)s.filmPos40=quiet||filmOffset39!==0||hold39!==null?seconds*24:0
 const delta=s.filmLast40==null||seek||s.sample==null?0:clamp(seconds-s.filmLast40,0,.12)*24
 s.filmLast40=seconds;s.filmQuiet40=quiet;s.filmOffset40=filmOffset39
 const desired=((s.filmPos40+delta)%576+576)%576,frame=Math.floor(desired),part=Math.floor(frame/48)
 if(filmBase39){
  reel39(part)
  if(frame%48>=13||reels39.get(part)?.length===48)reel39((part+1)%12)
  for(const key of reels39.keys()){const d=(key-part+12)%12;if(d>1&&d<11&&!pending39.has(key))reels39.delete(key)}
 }
 for(const key of cache39.keys())if((key-frame+576)%576>5)cache39.delete(key)
 for(let j=0;j<=5;j++){
  const n=(frame+j)%576,source=reels39.get(Math.floor(n/48))?.[n%48]
  if(!source||cache39.has(n))continue
  const pic=new Image();cache39.set(n,pic);pic.decoding='async'
  const url=typeof source==='string'?null:URL.createObjectURL(new Blob([source],{type:'image/webp'}))
  pic.src=url||'data:image/webp;base64,'+source
  pic.decode().then(()=>{pic.decoded=true;if(s.wanted===n&&filmActive())redraw('core')},compactError39).finally(()=>{if(url)URL.revokeObjectURL(url)})
 }
 s.wanted=frame
 const pic=cache39.get(frame)
 if(!pic?.decoded)return
 s.filmPos40=desired
 if(s.sample===frame)return
 filmCtx.clearRect(0,0,480,480);filmCtx.drawImage(pic,0,0)
 compact39.parentElement.style.backgroundImage='none'
 s.sample=frame;s.heading=-.655+frame*TAU/576;s.aperture=pulse39(frame/24)
}
function direct39(){
 if(!drawHero)return false
 live39=true;art35.classList.add('manual');return true
}
function inspect39(value){
 if(!direct39()&&value!==null)filmOffset39=(value?5:0)-timeline.core.time
 hold39=value
 key35.textContent=value===1?tr('Собрать','Assemble'):value===0?tr('Продолжить','Resume'):tr('Раскрыть','Open cube')
 redraw('core')
}
key35.onclick=()=>inspect39(hold39===1?0:hold39===0?null:1)
document.addEventListener('visibilitychange',()=>{if(!document.hidden){invalidate();wake()}})
addEventListener('pageshow',invalidate);addEventListener('orientationchange',invalidate)
window.visualViewport?.addEventListener('scroll',invalidate,{passive:true})
short35.addEventListener('change',()=>{redraw('core');invalidate()})
reduced.onchange=e=>{
 // The media query changes all sticky track lengths at once. Keep the reader's
 // active chapter, not its obsolete document pixel, when motion settings change.
 const anchor=tracks.find(r=>r.id===motionAnchor41?.id),fraction=motionAnchor41?.frac??0
 quiet=paused=e.matches;omega=orbitSpeed=0;hold39=null
 if(anchor){const b=anchor.el.getBoundingClientRect(),h=anchor.film.getBoundingClientRect().height
   window.scrollTo({top:scrollY+b.top+fraction*max(0,b.height-h),behavior:'instant'})
 }
 suspend();redraw(...ids);invalidate()
}

async function resource(name,priority='auto'){
 const response=await fetch(new URL(name,assetRoot),{priority})
 if(!response.ok)throw Error(name+' HTTP '+response.status)
 return response
}
async function unpack(name,bytes=false){
 const response=await resource(name,bytes?'low':'high')
 const output=new Response(response.body.pipeThrough(new DecompressionStream('gzip')))
 return bytes?output.arrayBuffer():output.text()
}
const gateFrames=$('#still'),gateCanvas=$('#rigAlt')
gateFrames.addEventListener('load',()=>redraw('control'))
function lostRig(){
 rigReady=false;rigFailed=true;drawRig=null
 $('#model').hidden=true;delete $('#rig').dataset.ready
 redraw('control')
}


const editions=$$('.edit dl>div,.edit .story-example,#answers details')
if(window.IntersectionObserver){
 const io=new IntersectionObserver(items=>{for(let e of items)if(e.isIntersecting){e.target.classList.add('readable');io.unobserve(e.target)}},{rootMargin:'0px 0px -4% 0px'})
 for(const item of editions)io.observe(item)
}
document.querySelectorAll('details').forEach(item=>item.addEventListener('toggle',()=>invalidate()))
addEventListener('pageshow',()=>invalidate())

const fixed=obj=>{if(obj && typeof obj==='object'){for(const v of Object.values(obj))fixed(v);Object.freeze(obj)}return obj}
const sources=fixed([
 {key:'guide',from:'email',teams:['support']},
 {key:'guide',from:'crm',teams:['support']},
 {key:'scope',from:'docs',teams:['projects'],owner:'projects'},
 {key:'partner',from:'calendar',teams:['projects','it']},
 {key:'reports',from:'docs',teams:['finance']},
 {key:'integration',from:'crm',teams:['dev']}
])
function route(task) {
  if (task.owner) return 'keep'
  if (task.teams.length !== 1)
    return 'review'
  const [team] = task.teams
  return team ? 'assign' : 'review'
}
function runLocal(feed,prior=[]){
 const registry=new Map(prior.map(x=>[x.key,{...x,from:[...x.from]}]))
 let added=0,changed=0
 for(const row of feed){
  if(!registry.has(row.key)){registry.set(row.key,{...row,from:[]});added++}
  let record=registry.get(row.key)
  if(!record.from.includes(row.from))record.from.push(row.from)
 }
 const trace=[]
 for(const task of registry.values()){
  const action=route(task),before=task.owner||null
  if(action==='assign'){task.owner=task.teams[0];changed++}
  trace.push({key:task.key,before,action,after:task.owner||null,line:action==='keep'?1:action==='review'?3:5})
 }
 return fixed({trace,records:[...registry.values()],added,changed})
}
const initial=runLocal(sources),journal=initial.trace
const before=journal.filter(event=>!event.before).length
function confirmLocal(owner){
 let copy=initial.records.map(r=>r.key==='partner'?{...r,owner:owner||undefined}:r)
 return fixed(copy)
}
function checkRepeat(owner){
 const records=confirmLocal(owner),run=runLocal(sources,records)
 return fixed({newTasks:run.added,changed:run.changed,stable:run.records.every((r,i)=>r.owner===records[i].owner&&r.from.join()===records[i].from.join())})
}
function makeOutputs(owner){
 const records=confirmLocal(owner)
 const customer=records.find(r=>r.key==='guide')
 const update={name:customer.key,service:customer.owner,source:customer.from}
 const summary=records.map(x=>[x.key,x.owner||'review'])
 const draft={key:'partner',destination:owner||'review',sent:false}
 return fixed({update,summary,draft,verified:checkRepeat(owner)})
}


const keys=[],layer=$('#board'),slots=[5,10,7,0,1,2,'Data','Validate','Review','Execute','Run',3,6,9,4,11,8]
for(let [i,k] of slots.entries()){
 let run=k==='Run',el=document.createElement('div')
 el.className='cap'+(run?' launch':typeof k==='string'?' cmd':'');if(typeof k!=='string')el.dataset.tool=media.names[k];else el.dataset.command=k
 for(let j=0;j<=9;j++){
  const face=document.createElement('div')
  face.style.transform='translateZ(calc(var(--u) * '+(j*.0305)+')) scale('+(1-j*.004)+')'
  if(j===9){
   face.className='surface'
   face.innerHTML=run?'<b>Run</b> ↵':typeof k==='string'?'<b>'+k+'</b>':'<img alt="'+media.names[k]+'" src="'+media.brands[k]+'" draggable="false">'
  }
  el.appendChild(face)
 }

 layer.appendChild(el);keys.push(el)
}
const lines=route.toString().split('\n')
function paintCode(active){
 $('#code').innerHTML=lines.map((line,i)=>'<span class="'+(i===active?'lineOn':'')+'">'+line.replace(/('[a-z]+'|\b(?:if|return|function|route|task|1)\b)/g,t=>'<b class="'+(t.startsWith("'")?'literal':t==='route'?'func':t==='task'?'var':t==='1'?'num':'kw')+'">'+t+'</b>')+'</span>').join('\n')
}


const clamp=(x,l=0,h=1)=>max(l,min(x,h)),mix=(a,b,q)=>a+(b-a)*q,smooth=x=>(x=clamp(x),x*x*(3-2*x)),ease=x=>1-(1-clamp(x))**3;
const load=async s=>{let i=new Image;i.src=s;await i.decode();return i},arts=[],marks=[]
function fill(style,x=0,y=0,a=w,b=h){ctx.fillStyle=style;ctx.fillRect(x,y,a,b)}
function grad(g,st){for(let i=0;i<st.length;i++){const a=st[i];g.addColorStop(Array.isArray(a)?a[0]:i/(st.length-1),Array.isArray(a)?a[1]:a)}return g}
function band(x,y,xx,yy,...st){return grad(ctx.createLinearGradient(x,y,xx,yy),st)}
function glow(x,y,r,c,stop=0){const g=grad(ctx.createRadialGradient(x,y,0,x,y,r),[c,[stop||.4,c.slice(0,7)+'25'],c.slice(0,7)+'00']);fill(g,x-r,y-r,2*r,2*r)}
function line(a,b,c,d,col,wd=1){ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(c,d);ctx.lineWidth=wd;ctx.strokeStyle=col;ctx.stroke()}
function circle(x,y,r,st,th=1){ctx.beginPath();ctx.arc(x,y,r,0,TAU);if(st){ctx.lineWidth=th;ctx.strokeStyle=st;ctx.stroke()}}
function cover(img,x,y,ww,hh,fx=.5,fy=.5,z=1){let sc=max(ww/img.width,hh/img.height)*z,iw=img.width*sc,ih=img.height*sc;let xx=x+(ww-iw)*fx,yy=y+(hh-ih)*fy;ctx.drawImage(img,xx,yy,iw,ih);return [xx,yy,iw,ih]}
const cubes=[];for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++)cubes.push([i,j,k])
const add=(a,b)=>a.map((x,i)=>x+b[i]),mul=(a,q)=>a.map(x=>x*q)
function spin(a,b,c){let A=cos(a),B=sin(a),C=cos(b),E=sin(b),F=cos(c),G=sin(c);return ([x,y,z])=>{let u=A*x+B*z,r=-B*x+A*z,v=C*y-E*r;return [u*F-v*G,u*G+v*F,E*y+C*r]}}
const ranges=[[0,1,2],[1,2,0],[2,0,1]],units=[[1,0,0],[0,1,0],[0,0,1]]
function poly(p,r){ctx.beginPath();ctx.moveTo((p[0][0]+p[3][0])/2,(p[0][1]+p[3][1])/2);for(let k=0;k<4;k++){let a=p[k],b=p[(k+1)%4];ctx.arcTo(a[0],a[1],b[0],b[1],r)}ctx.closePath()}
function fallbackCube(rotation,aperture){
const m=small, cx=w*.5,cy=h*.5
ctx.clearRect(0,0,w,h);const angle=rotation,pitch=.44+lift,un=aperture,sz=min(w,h)*.156*(1-.26*un),base=spin(angle+.09*(px-.5)+.17*sin(t*.42)+.3*un,pitch+.05*sin(t*.59)+(py-.5)*.055,-.102+.037*cos(t*.47)),fy=cy+sz*.062*sin(t*1.42),dst=10.8
function project(p){let s=sz*dst/(dst-p[2]);return [cx+p[0]*s,fy+p[1]*s]}
ctx.save();ctx.translate(cx,cy+sz*(1.99+.72*un));ctx.scale(1,.135);ctx.fillStyle=grad(ctx.createRadialGradient(0,0,0,0,0,sz*2.4),['#000207ef','#00040aad','#01050900']);ctx.fillRect(-3*sz,-3*sz,6*sz,6*sz);ctx.restore()
glow(cx,fy,3.5*sz,'#7dcaff55')
const objs=cubes.map((o,id)=>{let depth=hypot(...o),gap=1.028+un*(depth>1.55?.74:depth>1.1?.9:1.16);let p=base(mul(o,gap)),a=id*67;return {o,id,p,rot:spin(un*.132*sin(a+t*.65),un*.126*cos(a*.84+t*.41),un*.084*sin(a-t*.48))}}).sort((a,b)=>a.p[2]-b.p[2])
for(let {p,o,id,rot} of objs){
let center=project(p),core=id===13,axes=units.map(u=>base(rot(u)))
if(un>.07&&hypot(...o)==1){let v=(t*.67+.131*id)%1,b=center[0],d=center[1],x=mix(cx,b,v),y=mix(fy,d,v)
line(cx,fy,b,d,'#97dfff96',1);line(cx,fy,b,d,'#88e5ff24',5);glow(x,y,sz*.24,'#82d6ffcf');circle(x,y,sz*.03);ctx.fillStyle='#ffffff';ctx.fill()}
if(core){glow(cx,fy,sz*2,'#7ddafff0');glow(cx,fy,sz,'#efffffef')}
let faces=[]
for(let [k,i,j] of ranges)for(let sign of [-1,1]){
let n=mul(axes[k],sign),a=add(p,mul(n,.5)),light=n[2]*dst-n.reduce((s,x,z)=>s+x*a[z],0)
if(light<=.015)continue
let u=axes[i],v=axes[j];if(k===0){u=mul(axes[2],-sign);v=axes[1]}else if(k===1){u=axes[0];v=mul(axes[2],-sign)}else u=mul(u,sign)
let points=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y])=>project(add(add(a,mul(u,x*.5)),mul(v,y*.5))))
faces.push({points,n,k,i,j,sign,light,mid:project(a),z:a[2],outer:o[k]===sign})}
faces.sort((a,b)=>a.z-b.z)
for(let {points:R,n,k,i,j,sign,light,mid:[x,y],outer} of faces){
let scale=sz*dst/(dst-p[2]),r=scale*min(.072,.123*light/dst),u=(x-cx)/sz,v=(y-fy)/sz
const nL=-n[1]*.97-n[0]*.5+n[2]*.14,shine=clamp((nL+.14)/1.35),shine2=pow(clamp(1-abs(nL-.75+.12*u-.06*v)),6)
let side=clamp(-.93*n[1]),l=clamp(.038+.18*shine+.29*side+.28*shine2+.016*(u-v),.018,.75)
const steel=(q,tint=0)=>{let a=clamp(q)*239;return 'rgb('+a+','+(a*1.02+3+tint*.26)+','+(a*1.063+9+tint)+')'}
let shade=band(x-scale*.49,y-scale*.53,x+scale*.55,y+scale*.48,steel(l*(1.27+.3*side)+.025),[.39,steel(l+.017)],[.69,steel(l*.83)],steel(l*.67+.016))
const inner=(!outer&&o[k]!==0),power=inner?.7:(!outer?.4:0)
if(!outer){let radial=ctx.createRadialGradient(cx,fy,0,cx,fy,sz*(2.6+un));shade=grad(radial,['#e3faff',[.2,'#9fdbff'],[.54,inner?'#306992':'#214267'],[.8,'#10273d'],'#08111f'])}
if(core)shade=band(x-scale*.4,y-scale*.52,x+scale*.4,y+scale*.5,'#ffffff','#b7cbce','#859ba1')
poly(R,r);ctx.fillStyle=shade;ctx.fill()
ctx.lineJoin='round';ctx.lineWidth=scale*.024;ctx.strokeStyle=core?'#f5ffff':band(x-scale*.35,y-scale*.37,x+scale*.42,y+scale*.51,steel(l*1.18+.32),[.27,steel(l+.045)],[.48,steel(l*.54)],[.77,steel(l+.09)],'#050d18');ctx.stroke()
ctx.lineWidth=max(.4,scale*.005);ctx.strokeStyle=core?'white':'#b9e4ff49';ctx.stroke()
if(outer&&light>2.25){
let emblem=null
if(o[i]===0&&o[j]===0)emblem=[3,1,0,5,4,2][k+(sign<0?3:0)]
else if(o[i]===o[j]&&o[i]!==0&&k!==1)emblem=[4,9,5,6,7,2][k+(o[i]<0?3:0)]
if(emblem!=null&&warm(marks[emblem])){
let X=R[1][0]-R[0][0],Y=R[1][1]-R[0][1],U=R[3][0]-R[0][0],V=R[3][1]-R[0][1]
ctx.save();ctx.transform(X,Y,U,V,x,y);ctx.globalAlpha=.69+un*.27;let a=o[i]===0?.47:.295
if(l>.43)ctx.globalAlpha=.9
ctx.drawImage(marks[emblem],-a/2,-a/2,a,a);ctx.restore()}}
}
}
}

function makeStudio(T,r,scene,s){
 const tmp=new T.Scene();tmp.background=new T.Color(.012,.017,.025);
 const soft=(p,size,col,e,quat)=>{const ma=new T.MeshBasicMaterial({color:new T.Color(...col).multiplyScalar(e),side:T.DoubleSide,toneMapped:false});const a=new T.Mesh(new T.PlaneGeometry(size[0],size[1]),ma);a.position.fromArray(p);if(quat)a.quaternion.fromArray(quat);else a.lookAt(0,0,0);tmp.add(a)};
 const center=new T.Vector3(...s.worldCenter);
 for(const light of s.studioLights){
  const pos=new T.Vector3(...light.position).sub(center);
  const quat=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().set(...light.matrixRowMajor.flat()));
  soft(pos.toArray(),[light.size,light.height],light.colorLinear,Math.min(31,light.watts/(7.5*light.size*light.height)),quat.toArray());
 }
 const pm=new T.PMREMGenerator(r),rt=pm.fromScene(tmp,0,.05,80,{size:128,position:new T.Vector3()});scene.environment=rt.texture;scene.environmentIntensity=1.15;pm.dispose();
 tmp.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});tmp.clear();
 // No gray card, isotropic fill or omnidirectional light washing the plate interiors.
 // Compact direct key preserves pearl, markings and the nickel edge while the
 // six native strip reflections, not a global exposure, describe the body.
 const key=new T.DirectionalLight(0xe5edf8,1.32);key.position.set(-3,7,4);scene.add(key);
 const rim=new T.DirectionalLight(0xf1ddc6,.32);rim.position.set(4,4,-3);scene.add(rim);
 // Front-sided transparent contact sweep; disappears naturally when looking from below.
 const a=document.createElement('canvas');a.width=a.height=128;const ctx=a.getContext('2d'),grad=ctx.createRadialGradient(64,64,3,64,64,64);
 grad.addColorStop(0,'rgba(0,0,0,.82)');grad.addColorStop(.24,'rgba(0,0,0,.55)');grad.addColorStop(.65,'rgba(0,0,0,.14)');grad.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=grad;ctx.fillRect(0,0,128,128);
 const ink=new T.MeshBasicMaterial({map:new T.CanvasTexture(a),transparent:true,depthWrite:false});
 // The physical shadow stays attached to the mechanism, never to a DOM
 // rectangle. Fade THIS transparent material (not the model) to zero before
 // the viewport clips it. NDC is invariant to DPR, yaw and canvas size.
 ink.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec2 shadowScreen;\n'+shader.vertexShader.replace('#include <project_vertex>',
   '#include <project_vertex>\nshadowScreen=gl_Position.xy/gl_Position.w*.5+.5;');
  shader.fragmentShader='varying vec2 shadowScreen;\n'+shader.fragmentShader.replace('#include <map_fragment>',
   '#include <map_fragment>\nvec2 ed=min(shadowScreen,1.-shadowScreen);\nfloat feather=smoothstep(.018,.14,min(ed.x,ed.y));\ndiffuseColor.a*=feather;');
 };
 const ground=new T.Mesh(new T.PlaneGeometry(4.5,2.8),ink);ground.rotation.x=-Math.PI/2;ground.position.set(-.04,.002,0);scene.add(ground);
 return rt;
}

// Absolute sampling of the source clip; a terminal render, resize or new
// viewing angle must never rewind the mechanism (AnimationMixer.setTime
// restarts a previously clamped action at t=0 on the next evaluation).
function sampleNative(action,mixer,seconds,duration){action.paused=true;action.time=Math.max(0,Math.min(duration,seconds));mixer.update(0);}

// Collapse unanimated, opaque local draw parts only. Native moving GLTF nodes,
// transparent submeshes, sensor and official image stay in their own hierarchy.
function batchMechanism(THREE,gltf,mergeGeometries) {
 const model=gltf.scene;model.updateMatrixWorld(true);
 const moving=new Set(gltf.animations.flatMap(c=>c.tracks.map(t=>t.name.split('.')[0])));
 const targets=[],groups=new Map();model.traverse(o=>{
  if(!o.isMesh||o.isSkinnedMesh||o.children.length||moving.has(o.name)||!o.geometry||o.material?.transparent||Array.isArray(o.material)||o.material?.name?.startsWith('13 |'))return;
  let pivot=o.parent;while(pivot!==model&&pivot.parent&&!moving.has(pivot.name))pivot=pivot.parent;
  const key=pivot.uuid+o.material.uuid+Object.keys(o.geometry.attributes).sort().join(',');if(!groups.has(key))groups.set(key,{pivot,meshes:[]});groups.get(key).meshes.push(o);
 });
 for(const {pivot,meshes} of groups.values()){
  if(meshes.length<2)continue;const inv=pivot.matrixWorld.clone().invert(),m=new THREE.Matrix4(),parts=[];
  for(const o of meshes){const part=o.geometry.clone();m.multiplyMatrices(inv,o.matrixWorld);part.applyMatrix4(m);
   if(m.determinant()<0&&part.index){const ix=part.index.array;for(let i=0;i<ix.length;i+=3){const a=ix[i];ix[i]=ix[i+2];ix[i+2]=a}}parts.push(part)}
  const merged=mergeGeometries(parts,false);parts.forEach(p=>p.dispose());if(!merged)continue;
  const batch=new THREE.Mesh(merged,meshes[0].material);batch.name='A3 batch / '+meshes[0].material.name;batch.geometry.computeBoundingSphere();pivot.add(batch);
  for(const o of meshes)o.removeFromParent();
 }
}


function lighten(T,root){
 const cache=new Map()
 root.traverse(o=>{
   let m=o.material
   if(!m?.isMeshPhysicalMaterial||m.transparent)return
   if(!cache.has(m)){
    const l=new T.MeshStandardMaterial()
    T.MeshStandardMaterial.prototype.copy.call(l,m)
    l.side=m.map?T.DoubleSide:T.FrontSide
    l.roughness=Math.max(.115,m.roughness*.93)
    cache.set(m,l)
   }
   o.material=cache.get(m)
 })
}
let drawHero=null,drawRig=null,web=null,rigLoading=false,azimuth=0,lift=0,aimX=0,aimY=0,heroOpen=null,drag=null,ready=false,heroReady=false,rigYaw=0
function projectionContain(width,W,H,iw,ih){let a=W/H,hh=max(width*ih/iw,width/a);return [hh*a,hh]}
async function import3(){
 const blob=s=>URL.createObjectURL(new Blob([s],{type:'text/javascript'})),core=blob(addons.core)
 const url=blob(addons.three.replaceAll('./three.core.min.js',core)),link=s=>s.replaceAll("'three'","'"+url+"'")
 const util=blob(link(addons.util)),loader=blob(link(addons.loader).replaceAll('../utils/BufferGeometryUtils.js',util))
 return Promise.all([import(url),import(blob(link(addons.round))),import(loader),import(util)])
}
// Fetch the locale's recording early. Only build the GPU scene on approach.
let recording
function prepareRecording(){
 if(!recording)recording=Promise.all([
  unpack('gate-'+tr('ru','en')+'.bin',true),
  resource('gate.json','low').then(r=>r.json())
 ]).catch(()=>null)
 return recording
}
async function rig3(){
 if(rigLoading||!web)return
 rigLoading=true
 const [THREE,,{GLTFLoader},{mergeGeometries}]=web
 const canvas=$('#model'),art=canvas,g=$('#rig'),samples=[],POSTER_WIDTH=910,POSTER_HEIGHT=720
 const data=await prepareRecording()
 if(!data)throw Error('Gate recording unavailable')
 const [bytes,spec]=data
 recording=null
 if(rigFailed)return
    const renderer=new THREE.WebGLRenderer({canvas,preserveDrawingBuffer:false,antialias:!budgetMode,alpha:true,powerPreference:'high-performance'});renderer.setClearColor(0,0);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.AgXToneMapping;renderer.toneMappingExposure=1.0;
   const scene=new THREE.Scene(),cam=new THREE.OrthographicCamera(-3,3,3,-3,.02,100),gl=await new GLTFLoader().parseAsync(bytes,'');
   engrave(THREE,gl.scene);scene.add(gl.scene);const mix=new THREE.AnimationMixer(gl.scene),action=mix.clipAction(gl.animations[0]);action.setLoop(THREE.LoopOnce,1);action.clampWhenFinished=true;action.play();
   makeStudio(THREE,renderer,scene,spec);let signMat=null;
   let meshN=0;gl.scene.traverse(o=>{if(o.isMesh){meshN++;const ma=Array.isArray(o.material)?o.material:[o.material];for(const m of ma){
      // All markings reflect the same physical lights and environment as their host.
      if(m?.name===spec.signal?.material||o.name===spec.signal?.node)signMat=m;}}});
   batchMechanism(THREE,gl,mergeGeometries);if(budgetMode)lighten(THREE,gl.scene);
   const gate=gl.scene.getObjectByName(THREE.PropertyBinding.sanitizeNodeName('103 | RELEASE · movable register'));const carriage=gl.scene.getObjectByName(THREE.PropertyBinding.sanitizeNodeName('207 | TASK / ЗАДАЧА · 07'));
   const frames=spec.frames;if(frames.length!==282||!gl.animations.length)throw Error('unapproved geometry');
   const axis=new THREE.Vector3(0,1,0),target=new THREE.Vector3(...spec.worldCenter),p=new THREE.Vector3(),q=new THREE.Quaternion(),unit=new THREE.Vector3(),m4=new THREE.Matrix4(),k1=new THREE.Quaternion(),k2=new THREE.Quaternion(),pos2=new THREE.Vector3();
   function poseAt(fr){
    const a=Math.floor(fr)-1,i=Math.min(281,Math.max(0,a)),j=Math.min(281,i+1),t=fr-Math.floor(fr),c=frames[i],n=frames[j];p.fromArray(c.position).lerp(pos2.fromArray(n.position),t);
    m4.set(...c.cameraMatrixRowMajor.flat());k1.setFromRotationMatrix(m4);m4.set(...n.cameraMatrixRowMajor.flat());k2.setFromRotationMatrix(m4);
    q.copy(k1).slerp(k2,t);return c.orthoWidth+(n.orthoWidth-c.orthoWidth)*t;
   }
   let w=0,h=0,seq=0,budget=1.5,settled=false;
   function draw(fr,yaw){
    const W=timeline.control.width||art.clientWidth,H=timeline.control.height||art.clientHeight;if(!W||!H)return;
    if(samples.length>=3&&samples.slice(-3).every(d=>d>.12)&&budget>1){budget=1;w=0}else if(samples.length>=5&&samples.slice(-4).every(d=>d>.25)&&budget>.78){budget=.78;w=0}
    const still=(fr===1||fr===282)&&!orbitHand&&orbitSpeed<.008;if(w!==W||h!==H){settled=still;w=W;h=H;renderer.setPixelRatio(Math.min(devicePixelRatio||1,budget,Math.sqrt((budgetMode?222000:451000)/(W*H))));renderer.setSize(W,H,false)}
    const width=poseAt(fr)*.95,[dw,dh]=projectionContain(width,W,H,POSTER_WIDTH,POSTER_HEIGHT);
    cam.left=-dw/2;cam.right=dw/2;cam.top=dh/2;cam.bottom=-dh/2;cam.updateProjectionMatrix();
    cam.position.copy(p);cam.quaternion.copy(q);
    applyOrbit(cam,target,q,k1,k2);
    cam.updateMatrixWorld();
    sampleNative(action,mix,(fr-1)/24,gl.animations[0].duration);
    if(signMat&&spec.signal?.samples){const s=spec.signal.samples[Math.round(fr)-1];if(s){const b=s.color||s.baseColor;if(b)signMat.color.fromArray(b);if(s.emissionColor)signMat.emissive.fromArray(s.emissionColor);if(s.strength!==undefined)signMat.emissiveIntensity=s.strength}}
    renderer.render(scene,cam);
   }


 if(rigFailed)return
 bindRig()
 // The next chapter render owns the first visible pose and its caption.
 drawRig=draw;lastFr=-1
 g.dataset.renderer='Three.js '+THREE.REVISION
 canvas.addEventListener('webglcontextlost',()=>{lostRig()})
 redraw('control')
}

const pulse39=seconds=>.018+.455*(1-cos(seconds*TAU/12))
let rot=null,axis=null,omega=0
function hero3(){
 const [THREE,{RoundedBoxGeometry}]=web,T=THREE
 const canvas=document.createElement("canvas"),renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:false,powerPreference:'high-performance'})
 canvas.className="direct";canvas.setAttribute("aria-hidden","true");canvas.style.pointerEvents="none"
 const cam=new T.PerspectiveCamera(27,1,.1,55),scene=new T.Scene(),assembly=new T.Group()
 function createStudioCard(environmentScene, { position, width, height, color, intensity }) {
  const geometry = new THREE.PlaneGeometry(width, height);
  const cardColor = new THREE.Color(color).multiplyScalar(intensity);
  const material = new THREE.MeshBasicMaterial({
    color: cardColor,
    side: THREE.DoubleSide,
    toneMapped: false,
  });
  const card = new THREE.Mesh(geometry, material);
  card.position.fromArray(position);
  card.lookAt(0, 0, 0);
  environmentScene.add(card);
  return card;
}

function createPremiumStudioEnvironment(pmrem) {
  const environmentScene = new THREE.Scene();
  environmentScene.background = new THREE.Color(0x06080b);
  const cards = [
    createStudioCard(environmentScene, { position: [4.8, 1.35, 5.8], width: 8.4, height: 5.8, color: 0xd9dee5, intensity: 1.34 }),
    createStudioCard(environmentScene, { position: [-5.8, 0.55, 4.6], width: 4.6, height: 7.0, color: 0xaeb6c0, intensity: 1.12 }),
    createStudioCard(environmentScene, { position: [-4.3, 3.7, -5.8], width: 2.3, height: 6.8, color: 0xe9edf2, intensity: 1.20 }),
    createStudioCard(environmentScene, { position: [2.8, -4.5, -2.5], width: 6.2, height: 2.4, color: 0x848c96, intensity: 0.54 }),
  ];
  createStudioCard(environmentScene,{position:[.25,5,-1.5],width:9,height:2.25,color:0xf4f7ff,intensity:3}); createStudioCard(environmentScene,{position:[-4,1,-5],width:1.6,height:9,color:0xd4e7fc,intensity:3.4}); const texture = pmrem.fromScene(environmentScene, 0.075, 0.1, 30, {size:128}).texture;
  for (const card of cards) {
    card.geometry.dispose();
    card.material.dispose();
  }
  return texture;
}

const LOOKDEV_R1 = Object.freeze({
  selectedPreset: 'premiumHybrid',
  materialGroups: Object.freeze({
    graphiteFace: Object.freeze({ color: '#242a31', metalness: 0.84, roughness: 0.295, clearcoat: 0.16, clearcoatRoughness: 0.20, envMapIntensity: 1.18 }),
    gunmetalFace: Object.freeze({ color: '#2b323a', metalness: 0.86, roughness: 0.265, clearcoat: 0.20, clearcoatRoughness: 0.18, envMapIntensity: 1.22 }),
    blackChromeFace: Object.freeze({ color: '#181d23', metalness: 0.92, roughness: 0.225, clearcoat: 0.16, clearcoatRoughness: 0.16, envMapIntensity: 1.26 }),
    smokedCore: Object.freeze({ color: '#0c0f13', metalness: 0.48, roughness: 0.44, clearcoat: 0.06, clearcoatRoughness: 0.28, envMapIntensity: 0.66 }),
  }),
  environment: Object.freeze({ method: 'procedural PMREM studio reflection cards', cardCount: 4, sigma: 0.075, externalTextures: 0 }),
  lighting: Object.freeze({ hemisphereIntensity: 0.52, keyIntensity: 5.2, fillIntensity: 4.0, rimIntensity: 4.6, rectAreaLights: 3 }),
  colorManagement: Object.freeze({ outputColorSpace: 'SRGBColorSpace', toneMapping: 'ACESFilmicToneMapping', exposure: 1.0 }),
  postprocessing: 'NONE',
});

function physicalMaterial(spec) {
  return new THREE.MeshPhysicalMaterial({
    color: spec.color,
    metalness: spec.metalness,
    roughness: spec.roughness,
    clearcoat: spec.clearcoat,
    clearcoatRoughness: spec.clearcoatRoughness,
    envMapIntensity: spec.envMapIntensity,
  });
}

const faceGraphiteMaterial = physicalMaterial(LOOKDEV_R1.materialGroups.graphiteFace);
const faceGunmetalMaterial = physicalMaterial(LOOKDEV_R1.materialGroups.gunmetalFace);
const faceBlackChromeMaterial = physicalMaterial(LOOKDEV_R1.materialGroups.blackChromeFace);
const coreMaterial = physicalMaterial(LOOKDEV_R1.materialGroups.smokedCore);


 const pm=new T.PMREMGenerator(renderer);scene.environment=createPremiumStudioEnvironment(pm);pm.dispose()
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.04
 scene.add(assembly,new T.HemisphereLight(0xc0cfdf,0x0a0c10,.61))
 const moon=new T.DirectionalLight(0xf5f9ff,2.6);moon.position.set(-3,5,3);scene.add(moon)
 const edge=new T.DirectionalLight(0xa2c8ef,3.2);edge.position.set(4,3,-3);scene.add(edge)
 const light=new T.PointLight(0xb0e7ff,0,3.2,1.62);scene.add(light)
 const rock=new RoundedBoxGeometry(.975,.975,.975,budgetMode?1:2,.05)
 const metal=[faceGraphiteMaterial,faceGunmetalMaterial,faceBlackChromeMaterial]
 metal.forEach((m,i)=>{
  m.color.setHex([0x0b1018,0x111b24,0x06090f][i]);m.metalness=.78+i*.048;m.roughness=[.283,.329,.189][i]
  m.clearcoat=[.536,.338,.877][i];m.clearcoatRoughness=.131;m.envMapIntensity=.95
 })
 for(let m of metal)m.onBeforeCompile=sh=>{
 sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>',`
 outgoingLight *= .55;vec3 R = reflect(-normalize(vViewPosition),normal);
 float hor = R.y + R.x*.27 + .109*vViewPosition.x + .06*vViewPosition.y;
 float edgeLight = pow(1.-abs(dot(normal,normalize(vViewPosition))),2.);
 float sheen = .022 * exp(-pow(abs(hor-.18)*6.,2.)) + .012 * exp(-pow(abs(R.x+.83)*3.,2.));
 outgoingLight += vec3(.75,.855,1.)*(sheen + .096*edgeLight + .00086 + .001*abs(normal.y)+.079*exp(-pow(abs(R.x+.35*R.y+.04*vViewPosition.x+.86)*16.,2.)));
 #include <opaque_fragment>`)
}
const heart=new T.MeshPhysicalMaterial({color:0x142332,roughness:.186,clearcoat:.89,metalness:.67,emissive:0x709db7,emissiveIntensity:.12})
 const gemEdges=new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(.94,.94,.94)),new T.LineBasicMaterial({color:0xd0edff,transparent:true,opacity:.7}))
 const pieces=cubes.map(([x,y,z],i)=>{
  const box=new T.Mesh(rock,i===13?heart:metal[(i+abs(x)*3+abs(y)*7+abs(z)*4)%3])
  if(i===13)box.add(gemEdges);assembly.add(box);return box
 })
 const mapFaces=[
 ['z',1,0,0,1,-1,.74],['z',1,-1,1,1,5,.42],['z',1,1,-1,1,3,.48],
 ['x',1,1,0,0,0,.49],['x',1,1,1,-1,8,.41],['x',1,1,-1,1,6,.38],
 ['y',1,-1,1,-1,1,.47],['y',1,1,1,0,2,.51],
 ['z',-1,-1,0,-1,7,.44],['z',-1,0,1,-1,9,.42],['z',-1,1,-1,-1,10,.46],
 ['x',-1,-1,0,0,4,.52],['x',-1,-1,-1,-1,11,.52],
 ['y',-1,1,-1,0,10,.44],['y',-1,-1,-1,1,0,.47]]
 const textures={}
 for(const [face,sign,x,y,z,id,size] of mapFaces){
  const parent=pieces[cubes.findIndex(o=>o[0]===x&&o[1]===y&&o[2]===z)]
  if(!textures[id]){
   const tile=document.createElement('canvas');tile.width=tile.height=256
   const cc=tile.getContext('2d')
   if(id<0){cc.filter='brightness(1.65) contrast(1.04)';cc.drawImage($('.mast .proai-logo-r341__static'),0,0,256,256)}
   else{
    cc.drawImage(marks[id],8,8,240,240)
    cc.globalCompositeOperation='source-in'
    let g=cc.createLinearGradient(0,13,90,225);g.addColorStop(0,'#dbe1e8');g.addColorStop(.41,'#ced8e1');g.addColorStop(.72,'#e0e6ed');g.addColorStop(1,'#f1f5ff')
    cc.fillStyle=g;cc.fillRect(0,0,256,256)
   }
   const tex=new T.CanvasTexture(tile);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
   textures[id]=new T.MeshBasicMaterial({map:tex,transparent:true,toneMapped:false,opacity:1,depthWrite:false})
  }
  const obj=new T.Mesh(new T.PlaneGeometry(size*1.12,size*1.12),textures[id]);obj.position[face]=sign*.489
  if(face==='x')obj.rotation.y=sign*PI/2
  if(face==='y')obj.rotation.x=-sign*PI/2
  if(face==='z'&&sign===-1)obj.rotation.y=PI
  parent.add(obj)
 }

 const pulses=Array.from({length:3},(_,i)=>{let p=new T.Mesh(new T.SphereGeometry(.05,10,7),new T.MeshBasicMaterial({color:0xc9efff,transparent:true}));assembly.add(p);return p})
 const railGeom=new T.CylinderGeometry(.006,.006,1,6),rails=pulses.map(()=>{const r=new T.Mesh(railGeom,new T.MeshBasicMaterial({color:0xb4e1f5,transparent:true}));assembly.add(r);return r})
 const up=new T.Vector3(0,1,0),dir=new T.Vector3(),kernel=new T.Vector3()
 rot=new T.Quaternion();axis=new T.Vector3(0,1,0)
 const stepQ=new T.Quaternion(),pose=new T.Quaternion(),angles=new T.Euler()
 const surf=$('#cube3');surf.parentNode.appendChild(canvas)
 canvas.dataset.renderer='WebGL2';surf.dataset.brands=new Set(mapFaces.map(m=>m[5]).filter(n=>n>=0)).size
 canvas.addEventListener('webglcontextlost',()=>{drawHero=null;live39=false;art35.classList.remove('manual');document.body.dataset.heroFallback='';canvas.remove();redraw('core')})
 let lastW=0,lastH=0
 return function draw(q,op){
  const W=timeline.core.width,H=timeline.core.height,home=true
  if(!W||!H)return
  if(W!==lastW||H!==lastH){
   const ratio=min(devicePixelRatio,1.75,sqrt((budgetMode?219000:590000)/(W*H)))
   renderer.setPixelRatio(ratio);renderer.setSize(W,H,false)
   cam.aspect=W/H;cam.updateProjectionMatrix();lastW=W;lastH=H
  }


   cam.position.set(0,0,11.67/max(.31,min(1,W/H)))
   moon.intensity=2.6;light.position.set(0,0,0)
   // R39. Constant world heading, independent aperture. All secondary motion closes over 24 s.
   const turn=q*TAU/24,ang=-.655+turn,pitch=.538*cos(turn)
   pose.setFromEuler(angles.set(pitch,ang,.064+.014*sin(2*turn),'XYZ'))
   if(!drag&&!paused&&omega>.0009){rot.premultiply(stepQ.setFromAxisAngle(axis,omega*dt)).normalize();omega*=exp(-3.02*dt)}
   assembly.quaternion.multiplyQuaternions(rot,pose)
   assembly.position.y=.045*sin(3*turn)-.015*op
   assembly.scale.setScalar(1.056-.396*op)
   light.intensity=op*(6.7+1.57*sin(8*turn)+3.8*op**6)
   heart.emissiveIntensity=.083+op*(.33+.12*sin(8*turn))
   pieces.forEach((p,i)=>{
    const [x,y,z]=cubes[i],dist=hypot(x,y,z),k=smooth((op-.041*(x+y-z))*.944)
    const gap=1.003+k*(dist>1.55?.765:dist>1.01?.91:1.14)
    p.position.set(x*gap,y*gap,z*gap)
    p.rotation.set(.046*sin(i*3.92+turn*2)*k,.077*cos(i*2.8+turn*2)*k,.052*sin(turn*2+i)*k)
    if(i===13){p.rotation.set(.24*k+.17*sin(turn*2),-turn*2,.17+.092*cos(turn*2));p.scale.setScalar(.735+op*.107+.018*sin(turn*9))}
    if(z===1&&x===1){if(y===1)p.position.y+=.4*k;if(y===0)p.position.x+=.31*k}
   })
   pulses.forEach((p,i)=>{
    const a=q*.5+i/3,frac=a%1,rail=rails[i],to=pieces[[14,16,22,10,4,12][(i*2+Math.floor(a))%6]]
    const L=dir.copy(to.position).length();dir.normalize()
    rail.position.copy(dir).multiplyScalar(L*.5);rail.quaternion.setFromUnitVectors(up,dir);rail.scale.y=L
    p.position.copy(dir).multiplyScalar(.41+(L-.89)*frac)
    p.material.opacity=smooth((op-.25)*1.7)*sin(frac*PI)
    rail.material.opacity=p.material.opacity*.32
   })

  renderer.render(scene,cam)
  const s=timeline.core
  s.heading=ang;s.aperture=op;s.orientation=assembly.quaternion.toArray()
 }
}
function track(c,e){
 const T=web[0],b=c.getBoundingClientRect(),r=min(b.width,b.height)*.49
 let x=(e.clientX-b.left-b.width/2)/r,y=(b.top+b.height/2-e.clientY)/r,d=x*x+y*y
 return new T.Vector3(x,y,d<.5?sqrt(1-d):.5/sqrt(d)).normalize()
}
function bindHero(c){
 c.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return
  drag={x:e.clientX,y:e.clientY,prev:rot?track(c,e):null,last:e.timeStamp,side:true}
  omega=0;c.setPointerCapture(e.pointerId)
 }
 c.onpointermove=e=>{
  if(!drag||!e.isPrimary)return
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y
  if(drag.side){
   if(max(abs(dx),abs(dy))<7)return
   if(e.pointerType==='touch'&&abs(dx)<=abs(dy)){drag=null;return}
   drag.side=false
  }
  if(rot&&drag.prev&&direct39()){
   const T=web[0],now=track(c,e),delta=new T.Quaternion().setFromUnitVectors(drag.prev,now)
   const amount=drag.prev.angleTo(now)
   if(amount>.001){
    axis.crossVectors(drag.prev,now).normalize()
    rot.premultiply(delta).normalize()
    omega=paused?0:min(2.65,amount*1000/max(12,e.timeStamp-drag.last))
    drag.prev=now;drag.last=e.timeStamp
   }
  }else{filmOffset39+=dx*.041;drag.x=e.clientX;drag.y=e.clientY}
  redraw('core')
 }
 c.onpointerup=e=>{if(!e.isPrimary)return;if(drag&&e.timeStamp-drag.last>90)omega=0;drag=null}
 c.onpointercancel=()=>{omega=0;drag=null}
 c.onkeydown=e=>{
  if(e.key==='Escape'){c.blur();return}
  if(e.key==='Home'||e.key==='End'){e.preventDefault();inspect39(e.key==='End'?1:0);return}
  if(!e.key.startsWith('Arrow'))return
  e.preventDefault();const h=e.key==='ArrowLeft'||e.key==='ArrowRight',sign=e.key==='ArrowLeft'||e.key==='ArrowUp'?-1:1
  if(rot&&direct39()){axis.set(h?0:1,h?1:0,0);rot.premultiply(new web[0].Quaternion().setFromAxisAngle(axis,sign*.32))}
  else filmOffset39+=sign*1.25
  redraw('core')
 }
}
bindHero($('#cube3'));


// R22 panorama, optically displaced reflection and a traveling key light.
function portals(){
 const c=$('#water'),im=arts[2],gl=c.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'low-power'})
 if(!gl)return null
 const program=gl.createProgram()
 function compile(type,src){
  const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh)
  if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh))
  gl.attachShader(program,sh)
 }
 compile(gl.VERTEX_SHADER,`#version 300 es
 out vec2 coord;
 void main(){
  vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
  coord=vec2(p.x,1.-p.y);gl_Position=vec4(2.*p-1.,0.,1.);
 }`)
 compile(gl.FRAGMENT_SHADER,`#version 300 es
 precision highp float;
 in vec2 coord;
 out vec4 frag;
 uniform sampler2D scene;
 uniform vec4 crop;
 uniform float moment;
 uniform float focusAt;
 uniform float mode;
 void main(){
  vec2 uv=(coord-crop.xy)/crop.zw;
  float dist=max(uv.y-.746,0.);
  float wave=sin(dist*185.+moment*1.25)+.44*sin(dist*423.-moment*2.2+uv.x*13.);
  float center=.245+.255*focusAt;
  uv.x+=wave*dist*.026;
  uv.y+=sin(dist*250.+moment*1.49+uv.x*27.)*dist*.011;
  float phase=sin(moment*.87);
  float selected=0.;float beam=0.; vec3 reflected=vec3(0.);
  for(int i=0;i<3;i++){
   float f=float(i);vec2 local=(uv-vec2(.245+.255*f,.494))*vec2(2.197,1.);
   float hot=1.-smoothstep(0.,1.,abs(f-focusAt));
   float arch=length(vec2(local.x,min(0.,local.y)));
   float mid=exp(-12.*length(vec2(local.x,local.y-.06)));
   selected=max(selected,hot*exp(-4.7*abs(local.x)));float light=(.055+1.11*hot)*(.92+phase*.08);
   vec3 tint=i==0?vec3(.57,.68,1.):i==1?vec3(.91,.95,1.):vec3(1.,.71,.5);
   float rim=exp(-abs(arch-.173)*215.)*(1.-smoothstep(.725,.752,uv.y));
   float field=exp(-45.*abs(local.x))*exp(-16.*abs(uv.y-.747));
   reflected+=tint*light*(.23*rim+.16*mid+.28*field);
   float lens=(1.-smoothstep(.10,.176,arch))*(1.-smoothstep(.705,.754,uv.y));
   float life=i==0?sin(moment*.81):i==1?sin(moment*1.28):cos(moment*1.44);
   uv.y+=lens*hot*(.009*life-.009);
   if(i==1)uv.x+=lens*hot*(uv.y-.53)*.061*life;
   if(i==0)reflected+=lens*hot*vec3(.155,.19,.27)*exp(-abs(local.y+.09*local.x-.134*sin(moment*1.06))*104.);
   if(i==2)reflected+=tint*lens*hot*.082*pow(.5+.5*life,4.);
   uv+=(uv-vec2(.245+.255*f,.609))*lens*hot*(-.084);
   beam+=light*exp(-6.*length(vec2(local.x,local.y-.055)));
  }
  vec3 photo=texture(scene,clamp(uv,0.,1.)).rgb;
  float tone=dot(photo,vec3(.285,.6,.115));
  photo=mix(photo,vec3(tone)*vec3(.96,1.02,1.085),.42);
  float side=smoothstep(0.,.13,min(uv.x,1.-uv.x));
  float top=smoothstep(0.,.38,uv.y);
  vec3 base=vec3(.038,.043,.058);
  vec3 result=mix(base,photo*min(.54+beam*.85+.49*selected,1.51)+reflected,side*top);
  if(mode>0.) result=mix(base,result,smoothstep(.003,.21,coord.x)*smoothstep(.003,.21,1.-coord.x));
  result=mix(base,result,1.-smoothstep(mode>0.?.76:.678,mode>0.?1.:.911,coord.y));
  frag=vec4(result,1.);
 }`)
 gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('portals')
 gl.useProgram(program)
 const texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture)
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
 const loc=x=>gl.getUniformLocation(program,x),crop=loc('crop'),moment=loc('moment'),focusAt=loc('focusAt'),mode=loc('mode')
 c.addEventListener('webglcontextlost',()=>{pano=null;redraw('team')})
 return function(time,v){
  const W=timeline.team.width,H=timeline.team.height,ratio=min(1.65,devicePixelRatio,sqrt((budgetMode?342000:870000)/(W*H)))
  const ww=Math.round(W*ratio),hh=Math.round(H*ratio)
  if(c.width!==ww||c.height!==hh){c.width=ww;c.height=hh;gl.viewport(0,0,ww,hh)}
  const single=(small||isWidePhone)&&!quiet
  let iw=single?min(H*3.08,W*3.91):min(W*1.164,H*2.1)
  if(quiet&&(small||isWidePhone))iw=W*1.14;else if(single)iw*=1+.009*sin(time*.54)
  const ih=iw*im.height/im.width
  const cx=single?.245+.255*v:.5,water=single?.79:.643
  gl.uniform4f(crop,.5-iw*cx/W,water-ih*.748/H,iw/W,ih/H)
  gl.uniform1f(moment,time);gl.uniform1f(focusAt,v);gl.uniform1f(mode,single?1:0);gl.drawArrays(gl.TRIANGLES,0,3)
 }
}

let orbit=null,orbitHand=null,orbitAxis=null,orbitSpeed=0,orbitRevision=0
function applyOrbit(cam,target,orientation,world,temp){
 if(!orbit)return
 // Inverse view-space camera motion turns the visible part in the drag direction.
 world.copy(orientation).multiply(temp.copy(orbit).invert()).multiply(temp.copy(orientation).invert())
 cam.position.sub(target).applyQuaternion(world).add(target)
 cam.quaternion.premultiply(world)
}
function bindRig(){
 const T=web[0],c=$('#model'),change=new T.Quaternion()
 orbit=new T.Quaternion();orbitAxis=new T.Vector3()
 c.onpointerdown=e=>{
  if(!e.isPrimary)return
  orbitHand={point:track(c,e),when:e.timeStamp,x:e.clientX,y:e.clientY,touch:e.pointerType==='touch'}
  timeline.control.at=0;orbitSpeed=0;c.setPointerCapture(e.pointerId)
 }
 c.onpointermove=e=>{
  if(!orbitHand||!e.isPrimary)return
  if(orbitHand.touch){const dx=abs(e.clientX-orbitHand.x),dy=abs(e.clientY-orbitHand.y);if(max(dx,dy)<7)return;if(dy>=dx){orbitHand=null;timeline.control.at=0;wake();return}}
  const p=track(c,e),a=orbitHand.point.angleTo(p)
  if(a<.001)return
  orbitAxis.crossVectors(orbitHand.point,p).normalize()
  orbitSpeed=min(2.45,a*1000/max(12,e.timeStamp-orbitHand.when))
  orbit.premultiply(change.setFromUnitVectors(orbitHand.point,p)).normalize()
  orbitHand={point:p,when:e.timeStamp};orbitRevision++;redraw('control')
 }
 c.onpointerup=c.onpointercancel=c.onlostpointercapture=e=>{
  if(!orbitHand)return
  if(e.type!=='pointerup'||e.timeStamp-orbitHand.when>82)orbitSpeed=0
  orbitHand=null;timeline.control.at=0;wake()
 }
 c.onkeydown=e=>{
  if(!e.key.startsWith('Arrow'))return
  const x=e.key.endsWith('Left')||e.key.endsWith('Right')
  orbitAxis.set(x?0:1,x?1:0,0)
  orbit.premultiply(change.setFromAxisAngle(orbitAxis,/Left|Up/.test(e.key)?-.24:.24))
  orbitRevision++;redraw('control');e.preventDefault()
 }
}
function coastRig(delta){
 if(!orbit||orbitHand||orbitSpeed<.007||paused)return
 orbit.premultiply(new web[0].Quaternion().setFromAxisAngle(orbitAxis,delta*orbitSpeed)).normalize()
 orbitSpeed*=exp(-4.61*delta);orbitRevision++
}

function engrave(T,model){
 let outlet
 model.traverse(o=>{if(o.name.includes('integral_task_end')&&o.name.includes('outlet'))outlet=o})
 if(!outlet)throw new Error('Missing carrier engraving')
 const raster=document.createElement('canvas');raster.width=768;raster.height=240
 const ctx=raster.getContext('2d')
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#121b21'
 ctx.font='800 '+(lang?'160':'131')+'px Inter,Arial';ctx.fillText(tr('ЗАДАЧА','TASK'),384,126,747)
 const map=new T.CanvasTexture(raster);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 const face=new T.Mesh(new T.PlaneGeometry(.517,.184),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,toneMapped:false}))
 face.position.copy(outlet.position);face.position.y+=.004
 face.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3(0,0,-1),new T.Vector3(-1,0,0),new T.Vector3(0,1,0)))
 face.name='ProAI_verified_outlet';outlet.parent.add(face);outlet.removeFromParent()
}

// Each piece has its own permanently mounted viewport. No transfers between sections.
const sculptures=new Map()
function instrument(name,id,builder,seconds,position){
 const host=$(id),T=web[0]
 const canvas=document.createElement('canvas')
 canvas.className='sculpture';canvas.setAttribute('aria-hidden','true')
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:!budgetMode,powerPreference:'default'})
 renderer.setClearColor(0,0)
 const cam=new T.PerspectiveCamera(28,1,.1,50),scene=new T.Scene(),root=new T.Group()
 scene.add(root)
 const clock={value:0},scan={value:-3},spark={value:0}
 const uniformMaterials=new Map()
 function foil(color,shine=1,glass=0){
  const key=[color,shine,glass].join(':')
  if(uniformMaterials.has(key))return uniformMaterials.get(key)
  const mat=new T.ShaderMaterial({
   side:glass?T.DoubleSide:T.FrontSide,transparent:!!glass,depthWrite:!glass,
   uniforms:{base:{value:new T.Color(color)},shine:{value:shine},glass:{value:glass},clock,scan,spark,lock:{value:1},fin:{value:name==="start"?1:0}},
   vertexShader:`varying vec3 n,eye,point;void main(){
    vec4 mv=modelViewMatrix*vec4(position,1.);
    n=normalMatrix*normal;eye=-mv.xyz;point=(modelMatrix*vec4(position,1.)).xyz;
    gl_Position=projectionMatrix*mv;}`,
   fragmentShader:`varying vec3 n,eye,point;uniform vec3 base;
   uniform float clock,shine,glass,scan,spark,lock,fin;
   float pane(float t,float size){return exp(-t*t/(size*size));}
   void main(){
    vec3 N=normalize(n),V=normalize(eye);if(!gl_FrontFacing)N=-N;
    float F=pow(1.-abs(dot(N,V)),3.);
    vec3 R=reflect(-V,N);float v=R.y+.304*R.x+point.x*.127-.009*point.y;
    float w=R.x-.412*R.z+point.y*.087;
    float sky=.42+.31*R.y+.15*R.z;
    float window1=.7*pane(v-.335,.194)+.88*pane(v-.53,.021)+.7*pane(v+.73,.15);
    float window2=1.3*pane(w+.06,.11)+.85*pane(w-.695,.056)+.56*pane(w+1.28,.083);
    float stripe=.12*pane(v-.06,.018)+.055*pane(v-.018,.021)+.16*pane(v+.12,.043);
    float grain=sin((point.y+point.x*.11)*428.)*.007;
    vec3 body=base*(.105+sky*sky+.087*R.y+grain+shine*(window1+.77*window2+stripe));
    float band=pane(point.y-.253*point.x-scan,.19)*spark;
    vec3 b=body+shine*(F*.5+.04*window1+.116*stripe)*vec3(.65,.786,.97);
    b+=vec3(.72,.91,1.)*band*(.48+.52*shine);
    float alpha=1.;
    if(glass>.01){
     float vein=.2*pane(v+.19,.16)+.27*pane(w+.72,.068)+.22*pane(point.x+.3*point.y-.31,.26);
     b+=mix(vec3(.12,.3,.37),vec3(.57,.73,.87),.5+.5*R.y)*(F+vein);
     alpha=min(.97,glass+F*.47+vein+.17*band);
    }
    if(fin>.5){
      float env=R.x*.33+R.y*.47+point.y*.151+point.x*.084;
      float field=R.z*.6+point.x*.163+point.y*.09;
      float paneA=.175*pane(env-.485,.067)+.042*pane(env-.421,.013)+.135*pane(field-.65,.135)+.051*pane(env+.26,.052);
      float cutoff=smoothstep(-.22,-.17,env);
      b=b*(.32+.31*cutoff)+vec3(.74,.848,1.)*(paneA+.005+.09*F);
     }
     gl_FragColor=vec4(b,alpha*lock);
    #include <colorspace_fragment>
   }`
  })
  uniformMaterials.set(key,mat);return mat
 }
 function mesh(parent,g,m,x=0,y=0,z=0){
  const a=new T.Mesh(g,m);a.position.set(x,y,z);parent.add(a);return a
 }
 const draw=builder({T,root,cam,mesh,foil,scan,spark,renderer})
 let lastWidth=0,lastHeight=0
 const api={canvas,renderer,updates:0,sizes:0,draw(time,q,s){
   const W=s.width,H=s.height;if(!W||!H)return
   if(W!==lastWidth||H!==lastHeight){
    const ratio=min(1.8,devicePixelRatio,sqrt((budgetMode?343000:635000)/(W*H)))
    renderer.setPixelRatio(ratio);renderer.setSize(W,H,false)
    cam.aspect=W/H;cam.updateProjectionMatrix();lastWidth=W;lastHeight=H;api.sizes++
   }
   clock.value=time;draw(time,q,s)
   renderer.render(scene,cam);api.updates++
   if(!canvas.parentNode){host.style.opacity='0';host.parentElement.append(canvas)}
  }}
 canvas.addEventListener('webglcontextlost',()=>{canvas.remove();host.style.opacity='';sculptures.set(name,null);redraw(name)})
 return api
}
function artObject(name,time,q,s){
 if(!web)return false
 if(!sculptures.has(name)){
  try{sculptures.set(name,name==='context'?instrument(name,'#pack',fusion):instrument(name,'#result',matchwork))}
  catch(e){console.warn('Canvas fallback',name,e.message);sculptures.set(name,null)}
 }
 const obj=sculptures.get(name);if(!obj)return false
 obj.draw(time,q,s);return true
}

// A single projection shared by the metal tiles and their 2D fallback.
function fusion({T,root,cam,mesh,foil,scan,spark}){
 const point=new T.Group();root.add(point)
 const planes=[],rings=[],dust=[],R=web[1].RoundedBoxGeometry
 const edge=foil(0x758492,1.06),metal=foil(0x2a363e,1.16),steel=foil(0xb2bfc5,1.43)
 function texture(i){
  const c=document.createElement('canvas');c.width=c.height=512
  const g=c.getContext('2d')
  const ink=g.createLinearGradient(90,83,421,433)
  for(const [x,col] of [[0,'#eff8ff'],[.36,'#bbcbd5'],[.56,'#ffffff'],[1,'#bbcad5']])ink.addColorStop(x,col)
  g.shadowColor='#d6efff88';g.shadowBlur=12
  facet(g,256,256,132,i,ink)
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
  return new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false})
 }
 const enamel=new T.ShaderMaterial({
  uniforms:{light:{value:.0}},
  vertexShader:`varying vec3 norm;varying vec3 eye;varying vec3 local;void main(){
    vec4 p=modelViewMatrix*vec4(position,1.);norm=normalMatrix*normal;eye=-p.xyz;local=position;gl_Position=projectionMatrix*p;}`,
  fragmentShader:`varying vec3 norm;varying vec3 eye;varying vec3 local;uniform float light;
  void main(){vec3 n=normalize(norm),v=normalize(eye);float rim=pow(1.-abs(dot(n,v)),3.);
   vec3 refl=reflect(-v,n);float u=local.x*.75+local.y*.82+refl.x*.44+refl.y*.29+.044*sin(light);
   float b=.006+.009*max(0.,local.y)+.023*exp(-pow(abs(u+.145)*4.,2.))+.066*exp(-pow(abs(u-.945)*3.3,2.))+.044*exp(-pow(abs(u+1.14)*5.7,2.));
   b+=.145*rim+.173*exp(-pow(abs(refl.x+.58)*8.,2.));
   gl_FragColor=vec4(vec3(.79,.934,1.05)*b,1.);
   #include <colorspace_fragment>
  }`
 })
 const face=new R(1.64,1.64,.105,5,.051),body=new R(1.651,1.651,.242,5,.116),trim=new R(1.65,1.65,.033,2,.016)
 const starts=[[-1.735,.967],[1.742,.965],[-1.74,-.969],[1.737,-.966]]
 for(const [i,pos] of starts.entries()){
   const p=new T.Group();point.add(p)
   mesh(p,body,metal,0,0,-.081)
   mesh(p,trim,edge,0,0,-.131)
   mesh(p,trim,steel,0,0,.006)
   mesh(p,face,enamel,0,0,.058)
   const icon=mesh(p,new T.PlaneGeometry(1.6,1.6),texture(i),0,0,.114)
   const result=i===2?mesh(p,new T.PlaneGeometry(1.6,1.6),texture(4),0,0,.117):null
   planes.push({p,pos,i,result,icon})
 }
 for(let j=0;j<7;j++){
  const g=new T.TorusGeometry(1.365+j*.075,j===4?.031:.023,9,120)
  const tor=mesh(root,g,j===4?steel:j===1?edge:foil(0x53636d,.61),0,0,-1.15+j*.044)
  tor.scale.x=.889;rings.push(tor)
 }
 const streak=document.createElement('canvas');streak.width=256;streak.height=512
 const cc=streak.getContext('2d')
 cc.translate(128,256);cc.scale(.48,1)
 const gl=cc.createRadialGradient(0,0,0,0,0,252)
 for(const [at,color] of [[0,'#e6fcffff'],[.15,'#a0dcffb8'],[.38,'#80aeca62'],[1,'#699aaa00']])gl.addColorStop(at,color)
 cc.fillStyle=gl;cc.fillRect(-256,-256,512,512)
 const tex=new T.CanvasTexture(streak);tex.colorSpace=T.SRGBColorSpace
 function beam(w,h,z,opacity){
  return mesh(root,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,opacity,blending:T.AdditiveBlending}),0,0,z)
 }
 const aura=beam(4.6,5.1,-1.6,.34),spine=beam(.086,4.95,-.74,1),mist=beam(.57,5.4,-.81,.52)
 for(let j=0;j<7;j++)dust.push(beam(.076,.72,-.52,.76))
 return (t,q)=>{
  const a=smooth((q-1.36)/3.43)
  cam.position.z=10.35/min(1,cam.aspect/1.207)
  root.rotation.y=.048*sin(t*.524)
  rings.forEach((ring,i)=>{
   ring.rotation.set(.075*sin(t*.39+.192*i),.165*cos(t*.397+i*.099),.104*sin(t*.365))
   ring.position.z=-1.19+i*.042+.126*sin(t*.81+i*.47)
  })
  const f=sin(PI*a)
  dust.forEach((o,j)=>{o.position.y=4.53*((t*.247+j/7)%1-.5);o.position.x=.027*sin(j*3.9+t);o.material.opacity=(.5+.43*f)*max(0,1-abs(o.position.y)/2.16)})
  enamel.uniforms.light.value=t
  scan.value=2.76-5.48*((t*.205)%1);spark.value=.36+.53*f
  mist.material.opacity=.34+.42*f;spine.scale.x=1+.44*f
  planes.forEach(({p,pos,i,result,icon})=>{
    const m=smooth((q-1.57-i*.175)/2.64),rank=[1,0,3,2][i]
    const side=pos[0]>0?1:-1
    p.position.set(mix(pos[0]+side*.14*(1-ease(q>1.54?(q-1.54)/.49:0)),(rank-1.5)*.09,m),mix(pos[1]+.042*sin(t*.85+i),.196*(rank-1.5),m),mix(.1+.049*i,.304*rank,m))
    p.rotation.set(-.54+.046*sin(t*.72+i)+.055*m,-.14+.15*side+.05*cos(t*.61),-.103*side*(1-m)+m*.123)
    p.scale.setScalar(.975+(.18-(i===2?0:.11))*m)
    if(result){const k=smooth((q-4.11)/.53);result.material.opacity=k;icon.material.opacity=1-k}
  })
 }
}

function matchwork({T,root,cam,mesh,foil,scan,spark}){
 const result=confirmLocal(gateOwner||'it'),second=runLocal(sources,result).records
 // Swept, keyed metal strips. A translucent second registration fits the first face by face.
 const V=T.Vector3
 const profiles=[]
 const ownerMap=['support','projects','it','finance','dev']
 function contour(record,index,copy){
   const owner=ownerMap.indexOf(record.owner),action=initial.trace.find(r=>r.key===record.key).action
   const links=record.from.length, N=172,across=12,xyz=[],tri=[],colorset=[]
   function axis(t){
    return new V(1.82*sin(t),.98*sin(2*t+.167)+.192*cos(t),.91*cos(t)+.147*sin(3*t))
   }
   const profile=(i,j)=>{
    const t=TAU*i/N,point=axis(t)
    const tangent=axis(t+.001).sub(axis(t-.001)).normalize()
    const normal=new V(-tangent.y,tangent.x,0).normalize()
    const twist=.56+.81*cos(t-.42)+.23*sin(3*t)
    normal.applyAxisAngle(tangent,twist)
    const depth=new V().crossVectors(tangent,normal).normalize()
    const a=TAU*j/across, sg=(x)=>Math.sign(x)*pow(abs(x),.46)
    const pulse=.044*sin((owner+2)*t+.82*owner)
    const rise=.035*links*sin(2*t+index*.26)
    const base=(index-2)*.225+pulse*.51+rise
    point.addScaledVector(normal,base+sg(cos(a))*(copy?.092:.102))
    point.addScaledVector(depth,(copy?.077:.0)+sg(sin(a))*(copy?.012:.061))
    return point
   }
   for(let i=0;i<=N;i++){
    for(let j=0;j<across;j++){
      const p=profile(i,j)
      xyz.push(p.x,p.y,p.z)
      if(i===N)continue
      const a=i*across+j,b=i*across+(j+1)%across
      tri.push(a,b,a+across,b,b+across,a+across)
    }
   }
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));geo.setIndex(tri)
   geo.computeVertexNormals()
   const col=action==='review'?0xc7955f:action==='keep'?0x324858:[0x98afbf,0xaebfcd,0x88a5b8,0x718b9b,0xb2c4d5][index]
   const mat=copy?foil(0x83bbcf+index,1.27,.42):foil(col,1.29)
   const part=mesh(root,geo,mat)
   profiles.push({part,index,copy,record})
 }
 result.forEach((r,i)=>contour(r,i,false))
 second.forEach((r,i)=>contour(r,i,true))
 const field=$('#result')
 let X=0,Y=0,x=0,y=0
 field.onpointermove=e=>{if(quiet||e.pointerType!=='mouse')return;let r=field.getBoundingClientRect();X=(e.clientX-r.left)/r.width-.5;Y=(e.clientY-r.top)/r.height-.5}
 field.onpointerleave=()=>{X=Y=0}
 return(time,q)=>{
  const u=q*.65;
  const a=smooth((u-.24)/2.93),b=smooth((u-2.73)/1.57)
  x=mix(x,X,.095);y=mix(y,Y,.095)
  cam.position.z=(14.24-3.27*a)/min(1,cam.aspect/1.068)
  root.rotation.set(-.132+.175*sin(time*.65)+y*.33,-.45+.28*a+.16*cos(time*.55)+x*.38,.48+.28*a+.055*cos(time*.43))
  root.position.set(0,.045*sin(time*.74),0)
  for(const p of profiles){
   const i=p.index
   const k=smooth((u-.55-i*.16)/2.01)
   const aligned=p.copy?verified?.stable&&p.record.owner===result[i].owner&&p.record.key===result[i].key:true
   const offset=(p.copy?1:-1)*(1-(aligned?k:0))
   p.part.position.set(.06*offset,1.01*offset,.66*offset)
   p.part.rotation.z=.139*offset
   if(p.copy){p.part.visible=k<.999;p.part.material.uniforms.lock.value=1-smooth((k-.69)/.31)}
  }
  spark.value=verified?.stable?.85:0;scan.value=3.2-6.5*b
  if(u>4.30){spark.value=.85-.67*smooth((u-4.3)/.42);scan.value=-3.3}
 }
}


function flatProof(q=0,time=0){
 paint($('#result'),()=>{
  ctx.clearRect(0,0,w,h);const d=min(w,h),a=smooth((q-.85)/4.15),k=1-a,x=w*.5,y=h*.5
  ctx.save();ctx.translate(x,y);ctx.rotate(-.47+.14*a)
  for(const copy of [1,-1]){
   if(copy===1&&a>.999)continue
   ctx.save();ctx.translate(copy*d*.09*k,copy*d*.16*k);ctx.globalAlpha=copy===1?1-.45*a:1
   for(let i=0;i<5;i++){
    const r=d*.245,yy=(i-2)*d*.047
    ctx.beginPath();ctx.ellipse(0,yy,d*.315,r,.11*i,0,TAU)
    ctx.strokeStyle=band(0,yy-r,d*.31,yy+r,'#e0edf4',i===2?'#b58a67':'#536f80','#deebf2','#62737e')
    ctx.lineWidth=d*.032;ctx.stroke()
    ctx.strokeStyle='#effaff34';ctx.lineWidth=d*.003;ctx.stroke()
   }
   const p=time*.38+(copy===1?PI:0),xx=.315*d*cos(p),yy=.245*d*sin(p)
   glow(xx,yy,d*.052,'#c9e6f167');circle(xx,yy,d*.009);ctx.fillStyle='#dbeaf0';ctx.fill();ctx.restore()
  }
  ctx.restore()
 })
}
function paint(canvas,fn){
 const owner=timeline[canvas.closest("section").id],W=owner.width,H=owner.height
 if(W<64||H<64)return
 D=min(devicePixelRatio,1.7,sqrt(690000/(W*H)))
 let ww=Math.round(W*D),hh=Math.round(H*D)
 if(canvas.width!==ww||canvas.height!==hh){canvas.width=ww;canvas.height=hh}
 w=W;h=H;ctx=canvas.getContext('2d');ctx.setTransform(D,0,0,D,0,0);fn()
}
function stage(el,x){const n=el.live42||el;if(n.textContent!==x)n.textContent=x}
function reserve42(el,phrases){
 if(!el||el.live42)return
 const stack=document.createElement('bdi');stack.className='r42-text-stack'
 const live=document.createElement('bdi');live.className='r42-text-live';live.textContent=el.textContent
 stack.append(live)
 for(const x of new Set(phrases)){const m=document.createElement('bdi');m.className='r42-text-size';m.setAttribute('aria-hidden','true');m.setAttribute('data-copy',x);stack.append(m)}
 el.replaceChildren(stack);el.live42=live
}

function facet(c,x,y,r,type,colour){
 c.save();c.translate(x,y);c.scale(r,r);c.strokeStyle=colour;c.fillStyle=colour;c.lineJoin='round';c.lineCap='round';c.lineWidth=.089
 const box=(x,y,w,h,rad=.1)=>{c.beginPath();c.roundRect(x,y,w,h,rad);c.stroke()}
 const stroke=(...a)=>{c.beginPath();for(let i=0;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);c.stroke()}
 if(type===0){box(-.85,-.58,1.7,1.16,.14);stroke(-.81,-.46,0,.115,.81,-.46)}
 if(type===1){c.beginPath();c.arc(0,-.32,.335,0,TAU);c.stroke();c.beginPath();c.moveTo(-.68,.64);c.bezierCurveTo(-.68,-.03,.68,-.03,.68,.64);c.stroke();stroke(.42,-.66,.73,-.66,.73,-.35);stroke(-.42,-.66,-.73,-.66,-.73,-.35)}
 if(type===2){stroke(-.57,-.75,.19,-.75,.59,-.35,.59,.75,-.57,.75,-.57,-.75);stroke(.19,-.7,.19,-.35,.56,-.35);stroke(-.31,-.01,.31,-.01);stroke(-.31,.32,.13,.32)}
 if(type===3){box(-.72,-.57,1.44,1.28);stroke(-.72,-.18,.72,-.18);for(let i of [-1,1])stroke(i*.37,-.77,i*.37,-.4);stroke(-.33,.27,-.08,.46,.31,.07)}
 if(type===4){stroke(-.68,0,-.17,.51,.73,-.43)}
 c.restore()
}
function tile(x,y,size,depth,tilt,turn,symbol,shine=0,lid=false){
 const c=ctx,u=size
 c.save();c.translate(x,y);c.transform(1,turn,-.25,tilt,0,0)
 const shape=(dy,inset=0)=>{const a=u*.5-inset;c.beginPath();c.roundRect(-a,-a+dy,2*a,2*a,u*.124)}
 const paint=(colour,stroke,width)=>{c.fillStyle=colour;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}}
 const edge=band(-u*.5,0,u*.5,0,'#657179',[.035,'#151a1c'],[.19,'#33393d'],[.81,'#141719'],[.904,'#596167'],[.96,'#191d1e'],'#626c70')
 c.save();c.shadowColor='#030609bb';c.shadowBlur=size*.139;c.shadowOffsetY=size*.085;shape(depth);paint('#060809');c.restore()
 for(let i=depth;i>=0;i-=max(1,depth/26)){shape(i);paint(edge)}
 const face=band(-u*.5,-u*.49,u*.48,u*.44,lid?'#353d42':'#647078',[.15,lid?'#171b1e':'#353e44'],[.344,'#171e21'],[.52,lid?'#14181b':'#273034'],[.554,lid?'#171c1f':'#303a3f'],[.85,'#0d1214'],'#20272b')
 shape(0);paint(face,band(-u*.47,-u*.28,u*.45,u*.23,'#a5afb0','#343b42','#e2e9e8','#566265','#1a1f22','#afb8b9'),max(.96,size*.009))
 shape(0,size*.028);c.strokeStyle='#f1ffff24';c.lineWidth=max(.65,size*.003);c.stroke()
 if(shine>0){c.save();shape(0);c.clip();const a=u*(shine*2-1);c.fillStyle=band(a-.32*u,0,a+.32*u,.16*u,'#bad8d800','#d6eeed3d','#e1ecec03');c.fillRect(-u/2,-u/2,u,u);c.restore()}
 if(symbol>=0){facet(c,0,2,u*.238,symbol,'#030709da');facet(c,0,0,u*.238,symbol,band(-u*.22,-u*.21,u*.19,u*.2,'#fff','#96abae','#e4ecea','#bbc9c6'))}
 if(symbol===-2){
  for(let j=-1;j<2;j++){c.beginPath();c.roundRect(-u*(.24+.04*j),j*u*.115,u*(.48+.08*j),u*.038,u*.012);c.fillStyle=['#9cadb3','#dbe3e2','#68787b'][j+1];c.fill()}
 }
 c.restore()
}
function portal(q){
 paint($('#pack'),()=>{
 const r=min(w/1.235,h),x=w*.5,y=h*.502,p=smooth((q-1.2)/3.12)
 const flare=sin(p*PI)
 ctx.clearRect(0,0,w,h)
 ctx.save();ctx.translate(x,y);ctx.scale(1,.83)
 glow(0,0,.56*r,'#8dafb145')
 for(let j=0;j<7;j++){
  const a=(.322+j*.017)*r
  ctx.save();ctx.scale(.76,1);ctx.rotate(-.234)
  circle(0,0,a,band(-a,-a,a,a,'#42535a','#111619','#657174','#141a1c',j===4?'#c0d0d1':'#788b92','#2b3134'),r*(j===4?.012:.0065));ctx.restore()
 }
 ctx.restore()
 const seamX=x+.017*r
 ctx.save();ctx.globalAlpha=.5+flare*.5
 const ray=band(seamX,y-.47*r,seamX,y+.47*r,'#daf3ef00','#c6e1dd','#f5ffff','#c6e1dd','#daf3ef00')
 line(seamX,y-.47*r,seamX,y+.47*r,ray,r*.0036)
 ctx.restore()
 const start=[[-.408,-.197],[.397,-.191],[-.394,.207],[.39,.208]]
 for(const i of [1,0,3,2]){
  let [a,b]=start[i],f=smooth((q-1.57-i*.175)/2.64),order=[2,3,0,1][i]
  let posX=x+r*(a*(1+.055*(1-ease((q-1.54)/.49)))*(1-f)+(.012*order-.015)*f),posY=y+r*(b*(1-f)+(-.095*order+.14)*f)
  let cover=i===2&&f>.87
  tile(posX,posY,r*mix(.388,.525,f),r*.047,mix(.798,.59,f),mix(a*.27,-.135,f),cover?4:i,clamp((q-.6-i*.37)/2.5))
 }
 })
}
function stillAgents(q,role){
 paint($('#water'),()=>{
  ctx.clearRect(0,0,w,h)
  for(let i=0;i<3;i++){
   if(small&&i!==role)continue
   const x=small?w/2:w*(.186+.314*i),r=min(w/(small?2.45:8.6),h*.33),y=h*.48
   ctx.save();ctx.translate(x,y);ctx.globalAlpha=i===role?1:.48
   glow(0,0,r*1.52,'#acbfc32a')
   const metal=band(-r,-r,r,r,'#62777d','#d6e3e6','#3c4a4f','#9fb0af','#171a1e')
   ctx.beginPath();ctx.ellipse(0,0,.98*r,1.14*r,0,PI*.67,PI*2.33);ctx.strokeStyle=metal;ctx.lineWidth=r*.066;ctx.stroke()
   if(i===0)for(let j=-1;j<=1;j++)tile(j*r*.195,-j*r*.15,r*.74,r*.113,.78,-.22,-1)
   if(i===1){ctx.rotate(-.68);ctx.beginPath();for(let a=0;a<6.32;a+=.025)ctx.lineTo(r*.68*cos(a),r*.352*sin(2*a));ctx.lineWidth=.137*r;ctx.stroke()}
   if(i===2){for(let j of [-.45,-.08,.28]){ctx.beginPath();ctx.moveTo(j*r,-r*.42);ctx.lineTo((j+.34)*r,0);ctx.lineTo(j*r,r*.42);ctx.lineWidth=.19*r;ctx.stroke()}}
   ctx.restore()
  }
 })
}
function stillGate(q,phase){
 paint(gateCanvas,()=>{
  ctx.clearRect(0,0,w,h)
  // Captured directly from this locale's GLB at frames 32, 140, 223 and 276.
  if(warm(gateFrames)){
   const sw=gateFrames.naturalWidth/4,sh=gateFrames.naturalHeight
   const scale=min(w/sw,h/sh),dw=sw*scale,dh=sh*scale
   ctx.drawImage(gateFrames,phase*sw,0,sw,sh,(w-dw)/2,(h-dh)/2,dw,dh)
   return
  }
  const r=min(h,w),x=w*.5,y=h*.46,k=clamp(q/7)
  for(let j=-1;j<=1;j++){
   ctx.save();ctx.translate(x+r*j*.16,y-j*r*.043);ctx.rotate(-.22)
   const g=band(-r*.3,-r*.28,r*.3,r*.28,'#748186','#192126','#a1aaac','#23282c','#566870')
   ctx.beginPath();ctx.ellipse(0,0,r*.16,r*.32,0,0,TAU);ctx.strokeStyle=g;ctx.lineWidth=.068*r;ctx.stroke();ctx.restore()
  }
  const size=.289*r
  ctx.save();ctx.translate(x+mix(-.3,.259,k)*r,y+.032*r);ctx.rotate(-.14);ctx.fillStyle='#cdd6d3';ctx.beginPath();ctx.roundRect(-size*.58,-size*.29,size*1.16,size*.58,.055*size);ctx.fill()
  ctx.fillStyle='#171b1d';ctx.textAlign='center';ctx.font='600 '+size*.163+'px Inter,Arial';ctx.fillText(k>=256/282?tr('РЕЗУЛЬТАТ','RESULT'):tr('ЗАДАЧА','TASK'),0,size*.065);ctx.restore()
 })
}


function outputArt(q){
 paint($('#result'),()=>{
  ctx.clearRect(0,0,w,h)
  const size=min(w,h*1.31),x=w*.49,y=h*.475,k=smooth((q-.24)/2.45)
  let dx=x-.145*size*k,dy=y+.041*size*k
  ctx.save();ctx.translate(x,y+size*.31);ctx.scale(1,.142);glow(0,0,size*.51,'#010203ee');ctx.restore()
  const u=size*.423,ht=u*.954
  function bevel(x,y,dx,dy,turn,width,height){
   ctx.save();ctx.transform(dx,dy,turn,1,x,y)
   ctx.beginPath();ctx.roundRect(-width*.5,-height*.5,width,height,.042*width)
  }
  function path(pts,col,border){
   ctx.beginPath();for(let p of pts)ctx.lineTo(...p);ctx.closePath();ctx.fillStyle=col;ctx.fill()
   ctx.lineWidth=1;ctx.strokeStyle=border;ctx.stroke()
  }
  const Y=dy-ht/2,X=dx-u*.357
  const a=[X,Y-u*.102],b=[X+u*.711,Y+u*.115],c=[X+u*1.34,Y-u*.142],d=[X+u*.54,Y-u*.307]
  const low=v=>[v[0],v[1]+ht]
  path([a,b,c,d],band(...a,...c,'#737d81','#394246','#252c30','#47535a','#929d9e'),'#8f9a9e')
  path([b,c,low(c),low(b)],band(...b,...c,'#050708','#273134','#0d1113','#151b1e'),'#9caaad')
  for(let j=0;j<3;j++){
   let off=(j+.55)/3,ax=mix(b[0],c[0],off),ay=mix(b[1],c[1],off)
   line(ax,ay+ht*.08,ax,ay+ht*.91,'#020507',u*.094)
   line(ax-u*.039,ay+ht*.08,ax-u*.039,ay+ht*.91,'#b9d1d4',.009*u)
  }
  for(let j=2;j>=0;j--){
   let f=smooth((q-.26-(2-j)*1.01)/1.53)
   let off=(j+.55)/3,ax=mix(b[0],c[0],off),ay=mix(b[1],c[1],off)
   let reach=u*(.52+.087*j)*f
   if(reach<.3)continue
   let top=ay+ht*.102,bottom=ay+ht*.898,targ=top+u*(j-1)*(-.425*f),drop=bottom+targ-top
   let x0=ax+reach
   const high=[x0,targ],end=[x0,drop]
   path([[ax,top],high,end,[ax,bottom]],band(ax,top,x0,drop,'#8c999e','#263337','#10181a','#233033','#0d1214'),'#8b9b9e')
   path([[ax,top],[ax+.021*u,top-.012*u],[x0+.021*u,targ-.012*u],high], '#bdcfd4','#e0e9e9')
   path([high,[x0+.021*u,targ-.012*u],[x0+.021*u,drop-.018*u],end],band(x0,targ,x0,drop,'#deefed','#334649','#e5efec'),'#829193')
   ctx.save();ctx.translate(x0-(.16+.036*j)*u*f,targ+.38*ht);ctx.transform(.77,-.19,0,1,0,0);ctx.globalAlpha=f
   facet(ctx,0,0,u*.146,[0,2,1][j],'#d3e5e3');ctx.restore()
  }
  path([a,b,low(b),low(a)],band(X,Y,X+u*.66,Y+ht,'#515d60','#20272b','#14191d','#272d32','#13191c'),'#87989b')
  ctx.save();ctx.transform(.711,.217,0,1,a[0],a[1])
  ctx.beginPath();ctx.roundRect(.069*u,.072*u,.86*u,.817*u,.043*u);ctx.strokeStyle='#899b9d63';ctx.lineWidth=1;ctx.stroke()
  facet(ctx,u*.5,u*.485,u*.242,4,k>.96?'#c6ece6':'#a6b8b7')
  ctx.restore()
  line(...b,...low(b),band(...b,...low(b),'#799797','#defff8','#8c989c'),max(1.4,u*.01))
  ctx.save();ctx.translate(b[0],dy);ctx.scale(.23,1);ctx.globalAlpha=.21+.5*k;glow(0,0,u*.72,'#a0d4ce73');ctx.restore()
 })
}

let lensX=.36,lensY=.49,leanX=0,leanY=0
function cityMotion(q,office){
 const k=q
 paint($('#city'),()=>{
  const m=small,im=arts[1],side=min(w*.594,h*.662)
  const locations=[[.343,.492],[.548,.438],[.671,.507],[.47,.546]]
  const i=min(2,Math.floor(k)),f=k-i
  const X=mix(locations[i][0],locations[i+1][0],f)+leanX*.103,Y=mix(locations[i][1],locations[i+1][1],f)+leanY*.078
  const damping=paused?1:1-exp(-dt*18)
  lensX=mix(lensX,X,damping);lensY=mix(lensY,Y,damping)
  const x=clamp(lensX*w,side*.613,w-side*.613),y=clamp(lensY*h,side*.606,h-side*.606)
  const tilt=-.19+.16*sin(t*.42)+.083*leanX
  const baseY=0,hh=h-baseY
  function landscape(mag){
   if(!im)return
   const sc=max(w/im.width,hh/im.height)*(m?1.18:1.31)
   ctx.save();ctx.translate(x,y);ctx.scale(mag,mag);ctx.translate(-x,-y)
   ctx.translate(w*.51+sin(t*.31)*.012*w-leanX*.032*w,baseY+hh*.534-leanY*.018*h)
   ctx.scale(1,1);ctx.rotate(-.025)
   ctx.drawImage(im,-im.width*sc*(.505),-im.height*sc*.54,im.width*sc,im.height*sc)
   ctx.restore()
  }
  ctx.clearRect(0,0,w,h);landscape(1)
  ctx.globalCompositeOperation='destination-in'
  let fade=band(0,0,0,h,'#0000',[.25,'#000'],[.79,'#000'],'#0000')
  fill(fade);fill(band(0,0,w,0,'#0000',[.21,'#000'],[.83,'#000'],'#0000'));ctx.globalCompositeOperation='source-over'
    // The route continues across the city beyond the aperture.
  const hubs=[[.04,.62],[.28,.38],[.63,.45],[.77,.61],[.94,.29]]
  ctx.save();ctx.globalCompositeOperation='lighter'
  for(let j=0;j<4;j++){
    const [u,v]=hubs[j],[a,b]=hubs[j+1]
    const ax=u*w,ay=v*h,bx=a*w,by=b*h,cx=(ax+bx)*.5,cy=min(ay,by)-h*(.135+.023*j)
    const curve=k=>[ax*(1-k)**2+2*cx*(1-k)*k+bx*k*k,ay*(1-k)**2+2*cy*(1-k)*k+by*k*k]
    ctx.beginPath();ctx.moveTo(ax,ay);ctx.quadraticCurveTo(cx,cy,bx,by)
    ctx.strokeStyle=j<=office?'#98ddfb8b':'#bbdefa42';ctx.lineWidth=1.15;ctx.stroke()
    if(j<=office){
     const phase=(.45*t+j*.33)%1
     const dot=curve(phase)
     glow(...dot,side*.074,'#67cce7aa');circle(...dot,1.85);ctx.fillStyle='white';ctx.fill()
    }
  }
  ctx.restore()

  ctx.save()
  ctx.globalCompositeOperation='lighter'
  for(let z=0;z<8;z++){
   const a=z%2===0?-.047:1.047,b=[.14,.25,.72,.79,.55,.6,.36,.43][z]
   const ax=w*a,ay=h*b,ex=x+(a<0?-1:1)*side*.365,ey=y+side*(b-.5)*.69
   const controlX=mix(ax,ex,.63),controlY=ay+(z%4<2?-.18:.17)*h
   const P=v=>[mix(mix(ax,controlX,v),mix(controlX,ex,v),v),mix(mix(ay,controlY,v),mix(controlY,ey,v),v)]
   const light=(t*.26+.294*z)%1
   ctx.beginPath();ctx.moveTo(ax,ay);ctx.quadraticCurveTo(controlX,controlY,ex,ey)
   ctx.lineWidth=1.45;ctx.strokeStyle=band(ax,ay,ex,ey,'#b7d9ff00','#c5e5ff55','#7acdeca6');ctx.stroke()
   for(let n=0;n<7;n++){const v=max(0,light-n*.023);line(...P(v),...P(max(0,v-.024)),'rgba(155,209,240,'+((7-n)/9)+')',1.57)}
   glow(...P(light),side*.043,'#b5efffa6')
  }
  ctx.restore()
  ctx.save();ctx.translate(x,y);ctx.rotate(tilt)
  const ring=(s,rd=.278)=>{ctx.beginPath();ctx.roundRect(-side*s*.5,-side*s*.5,side*s,side*s,rd*side*s)}
  ring(1.045);ctx.shadowBlur=side*.2;ctx.shadowColor='#000a';ctx.shadowOffsetY=side*.075;ctx.fillStyle='#141a21';ctx.fill();ctx.shadowBlur=0;ctx.shadowOffsetY=0
  for(const [size,wd,styles] of [[1.043,1.8,['#96aab9','#465667','#d6e6f5','#2a323c']],[1.008,.031*side,['#737c87','#151a21','#5c6a79','#111319','#9cabb7']],[.965,1.1,['#ecf4ff','#39414a','#98adc2']]]){
   ring(size);ctx.strokeStyle=band(-side*.5,-side*.3,side*.5,side*.43,...styles);ctx.lineWidth=wd;ctx.stroke()
  }
  ring(.955);ctx.clip();ctx.rotate(-tilt);ctx.translate(-x,-y)
  landscape(1.3+.42*sin(q*.95)+.18*q)
  fill(band(x,y-side*.66,x,y+side*.53,'#071623cc','#152c4170','#050c15fb'))
  const pts=[[-.54,.08],[-.289,-.057],[-.117,-.24],[.091,-.023],[.274,-.138]]
  ctx.save();ctx.translate(x,y);ctx.scale(side,side)
  for(let col=-5;col<6;col++){
    const off=(col+.19*sin(t*.51))*.125
    ctx.beginPath();ctx.moveTo(off-.59,-.08);ctx.lineTo(off,.19);ctx.lineTo(off+.59,-.08)
    ctx.strokeStyle='#d3edff38';ctx.lineWidth=.0025;ctx.stroke()
  }
  ctx.restore()
  const focus=office+1
  for(let i=0;i<4;i++){
   const A=pts[i],B=pts[i+1],active=i<focus
   let point=f=>[x+mix(A[0],B[0],f)*side,y+(mix(A[1],B[1],f)-sin(f*PI)*.085)*side]
   for(let j=0;j<20;j++)line(...point(j/20),...point((j+1)/20),active?'#d9eeffbf':'#d9edff50',active?1.64:.89)
   const v=(t*.55+i*.76)%1
   if(active){const u=point(v);glow(...u,side*.062,'#b1dbffcc');circle(...u,side*.006);ctx.fillStyle='white';ctx.fill()}
  }
  const [nx,ny]=pts[focus].map(v=>v*side),X0=x+nx,Y0=y+ny
  glow(X0,Y0,.143*side,'#b3deff93');circle(X0,Y0,side*.03,'#eff8ff',1.4);circle(X0,Y0,side*.015);ctx.fillStyle='#e5f7ff';ctx.fill()
  circle(X0,Y0,side*(.032+((t*.6)%1)*.095),'#d2ebff77',1)
  ctx.fillStyle='#e9f5ff';ctx.textAlign='center';ctx.font='520 '+max(12,side*.052)+'px Inter, Arial'
  ctx.shadowColor='#05080a';ctx.shadowBlur=7
  ctx.font='510 '+max(16,side*.072)+'px Inter, Arial';const system=tr(['План проекта','Учётная система','CRM','Служба поддержки'],['Project plan','Finance system','CRM','Service desk'])
  const transfer=tr(['План приложен','Бюджет проверен','Письмо подготовлено','История доступна'],['Plan attached','Budget checked','Reply drafted','History available'])
  ctx.fillStyle='#fff';ctx.fillText(system[office],x,y+side*.217,side*.74)
  ctx.font='470 '+max(15,side*.053)+'px Inter, Arial';ctx.fillStyle='#c4e4f2';ctx.fillText(transfer[office],x,y+side*.312,side*.738);ctx.shadowBlur=0
  ctx.translate(x,y);ctx.rotate(tilt)
  const flare=side*.11*sin(.72*t)
  fill(band(-side*.4+flare,-side*.25,side*.3+flare,side*.14,'#d8ecff31',[.23,'#d8ecff09'],[.26,'#d8ecff22'],[.32,'#d8ecff00'],'#d8ecff08'),-side,-side,side*2,side*2)
  ring(.9);ctx.strokeStyle='#deefff50';ctx.lineWidth=.86;ctx.stroke();ctx.restore()
 })
}
$('#city').onpointermove=e=>{if(quiet||e.pointerType!=='mouse')return;const r=e.target.getBoundingClientRect();leanX=clamp((e.clientX-r.left)/r.width-.62,-.55,.49);leanY=clamp((e.clientY-r.top)/r.height-.5,-.47,.5);redraw('network')}
$('#city').onpointercancel=$('#city').onpointerleave=()=>{leanX=leanY=0;redraw('network')}


const runtime={core:24,context:7.1,team:2,run:9.15,control:7.65,network:3,proof:7.8}
const story=tr([
 ['Данные','Анализ','Действие','Проверка'],
 ['Запросы получены','Повторы определены','Задачи готовы'],
 ['Сбор и проверка','Распределение','Выполнение'],
 ['Сопоставляет письмо с записью в CRM и выявляет повтор.','Выбирает следующий шаг и определяет, кто за него отвечает.','Выполняет разрешённое действие и возвращает результат на проверку.'],
 ['План работ','Сверка бюджета','Черновик ответа','История решений']
],[
 ['Data','Analysis','Action','Verification'],
 ['Requests received','Duplicates identified','Tasks ready'],
 ['Review','Coordination','Execution'],
 ['Compares the email with the CRM entry and identifies a duplicate.','Selects the next step and the person or team responsible.','Performs the approved action and returns the result for review.'],
 ['Work plan','Budget check','Draft reply','Decision history']
])
const roles=$$('#roles span')
roles[0].classList.add("current")
roles.forEach((el,i)=>{
 const info=document.createElement('div');info.className='bio'
 const what=document.createElement('strong');what.textContent=story[2][i]
 const how=document.createElement('p');how.textContent=story[3][i]
 info.append(how);el.appendChild(info)
})
function syncCast(index,s){
 if(s.activeRole===index&&s.isQuiet===quiet)return
 s.activeRole=index;s.isQuiet=quiet
 roles.forEach((el,i)=>{el.classList.toggle('current',i===index);el.setAttribute('aria-current',i===index?'step':'false')})
 annotate(s,'team-'+index)
}
let runEvents=[],example=null,verified=null,displayedLine=-1,pressed=-2
const status42=tr([
 'Из пяти задач одна требует решения.',
 'У одной задачи уже есть исполнитель.',
 'Для трёх задач подходит ровно одна команда.',
 'Доступ могут оформить две команды.',
 'Четыре задачи распределены. Одна ждёт решения.'
],[
 'Five tasks. One needs a decision.',
 'One task already has an owner.',
 'Three tasks match exactly one team each.',
 'Two teams can arrange access.',
 'Four tasks assigned. One decision left.'
])
const labels42=tr([
 ['Запрос на доступ','Партнёру нужен доступ к проекту.'],
 ['Нужен выбор','Проектная команда или ИТ-отдел?'],
 ['Решение руководителя','Оформить доступ поручено ИТ-отделу.'],
 ['Задача передана','Запрос в очереди ИТ-отдела.']
],[
 ['Access requested','A partner needs project access.'],
 ['Decision required','Project team or IT?'],
 ['Manager’s decision','IT will arrange access.'],
 ['Task assigned','The request is in the IT queue.']
])
const notes42=tr(['Первый запуск','Повторная проверка','Совпало'],['First run','Checking again','Match confirmed'])
const r35AssignmentNotes42=tr(['Фиксируем, кому назначены задачи.','Сверяем назначения с первым запуском.','Новых задач нет. Все назначения сохранены.'],['Recording the task assignments.','Comparing assignments with the first run.','No new tasks. All assignments preserved.'])
reserve42($('#merged'),story[1])
reserve42($('#context .r36-stage-meta'),tr(['01 / 03 · Источники','02 / 03 · Сопоставление','03 / 03 · Единая задача'],['01 / 03 · Intake','02 / 03 · Matching','03 / 03 · Unified task']))
reserve42($('#runStatus'),status42)
reserve42($('#rigTitle'),labels42.map(pair=>pair[0]))
reserve42($('#decision'),labels42.map(pair=>pair[1]))
reserve42($('#officeText'),[...story[4],tr('План запуска, бюджет и согласования остаются с задачей.','The launch plan, budget and approvals stay with the task.')])
reserve42($('#auditBottom'),r35AssignmentNotes42)
reserve42($('#provenance'),notes42)
for(const role of roles)reserve42(role.querySelector('.bio p'),story[3])
paintCode(-1)
const syntax=$$('#code span')
syntax.forEach(line=>line.classList.add('typed'))
function runProgram(q,s){
 const phase=q<3.25?0:q<5.1?1:q<6.95?2:q<9.15?3:4
 if(phase>=2&&!example){example=runLocal(sources);runEvents=example.trace.map(x=>x.action)}
 const active=[0,1,5,3,-1][phase]
 if(displayedLine!==active){syntax.forEach((el,i)=>el.classList.toggle('lineOn',active===i));displayedLine=active}
 const key=phase===0?6:phase===1?7:phase===2?10:phase===3?8:9
 if(pressed!==key){const tools=phase===0?['openai','claude']:phase===1?['gmail','github']:phase===2?['n8n','make']:phase===3?['telegram','gmail']:[];keys.forEach((el,i)=>el.classList.toggle('lit',i===key||tools.includes(el.dataset.tool)));pressed=key}
 const turn=smooth(q/3.27)
 if(s.boardTurn!==turn){
  layer.style.transform='rotateX('+(46-6*turn)+'deg) rotateZ('+(-27+6*turn)+'deg)'
  s.boardTurn=turn
 }
 const status=status42
 const valid=phase<4||example.changed===3&&example.trace.filter(x=>x.action==='review').length===1&&checkRepeat(null).stable
 stage($('#runStatus'),valid?status[phase]:tr('Нужна сверка','Review required'))
 annotate(s,'rule-'+phase)
}
function review(q,s){
 // Skip the identical lead frames. GLB cues: rules 92, external signal 162, handoff 256.
 const fr=18+264*clamp(q/runtime.control),marker=Math.round(fr)
 coastRig(dt)
 const i=marker<92?0:marker<162?1:marker<256?2:3
 const labels=labels42
 stage($('#rigTitle'),labels[i][0]);stage($('#decision'),labels[i][1]);annotate(s,'gate-'+i)
 gateOwner=i>=2?'it':null
 if(drawRig&&(lastFr!==fr||orbitRevision!==lastYaw)){
  try{
   drawRig(fr,0);lastFr=fr;lastYaw=orbitRevision
   if(!rigReady){
    $('#model').hidden=false;gateCanvas.hidden=true
    rigReady=true;$('#rig').dataset.ready='true'
   }
  }catch{lostRig()}
 }
 if(!drawRig){
  stillGate(fr/282*7,i)
  gateCanvas.dataset.step=String(i);gateCanvas.hidden=false
 }
}
function certify(){
 const owner=gateOwner||'it',records=confirmLocal(owner),repeat=runLocal(sources,records)
 const count=name=>initial.trace.filter(x=>x.action===name).length
 const same=repeat.records.length===records.length&&records.every(rec=>repeat.records.some(b=>rec.key===b.key&&rec.owner===b.owner&&rec.from.join()===b.from.join()))
 const changes=repeat.changed,newTasks=repeat.added
 return {total:records.length,rule:count('assign'),kept:count('keep'),human:count('review'),newTasks,changes,stable:same&&!changes&&!newTasks&&records.every(x=>x.owner)&&makeOutputs(owner).verified.stable}
}
verified=certify()
const demo=makeOutputs('it')
if(verified.stable&&demo.update.service==='support'&&demo.update.source.includes('email')&&demo.update.source.includes('crm')){
 $('#outSummary').textContent=tr(
  'Письмо и запись в CRM объединились в одну задачу для поддержки. При повторном запуске сохранились все '+verified.total+' назначений.',
  'Support has one task linked to both the email and the CRM record. A second run kept all '+verified.total+' assignments.'
 )
}
function receipt(q,s){
 const i=q<2.1?0:q<6.65?1:2
 if(s.phase!=='verified-'+i){
  if(i>=1)verified=certify()
  const notes=notes42
  stage($('#provenance'),verified.stable?notes[i]:tr('Нужна проверка','Review required'))
  const r35AssignmentNotes=r35AssignmentNotes42;stage($('#auditBottom'),verified.stable?r35AssignmentNotes[i]:tr('Назначения требуют проверки.','Review the task assignments.'))
  annotate(s,'verified-'+i)
 }
 if(!artObject('proof',s.time,q,s)){flatProof(q,s.time);s.flat=s.width}
}
function chapter(id,q,s){
 if(id==='core'){
  const seconds=s.time+filmOffset39
  let op=pulse39(seconds)
  if(hold39!==null)op=hold39?.928:.018
  if(drawHero&&s.aperture!=null&&!quiet&&live39)op=clamp(op,s.aperture-dt*.69,s.aperture+dt*.69)
  if(filmActive())film39(seconds,s)
  else if(drawHero)drawHero(seconds,op)
  else paint($('#cube3'),()=>fallbackCube(-.655+seconds*TAU/24,op))
  const i=Math.floor((s.time%24)/6)
  annotate(s,'core-'+i)
 }else if(id==='context'){
  const sourceQ=1.54+.32*q+.27*max(0,q-2.15); if(!artObject('context',s.time,sourceQ,s))portal(sourceQ)
  let i=s.step42??(q<2.15?0:q<6.37?1:2)
  stage($('#merged'),story[1][i]);stage($('#context .r36-stage-meta'),('0'+(i+1))+' / 03 · '+tr(['Источники','Сопоставление','Единая задача'],['Intake','Matching','Unified task'])[i]);annotate(s,'source-'+i)
 }else if(id==='team'){
  let i=s.step42??Math.round(q)
  if(pano)pano(s.time,q)
  else{$('#water').style.backgroundPosition=(24.5+25.5*q)+'% 50%';$('#water').classList.add('poster')}
  syncCast(i,s)
 }else if(id==='run')runProgram(q,s)
 else if(id==='control')review(q,s)
 else if(id==='network'){
  const i=s.step42??Math.round(q)
  cityMotion(q,i)
  highlight('#departments',i);stage($('#officeText'),quiet?tr('План запуска, бюджет и согласования остаются с задачей.','The launch plan, budget and approvals stay with the task.'):story[4][i]);annotate(s,'system-'+i)
 }else if(id==='proof')receipt(q,s)

}

let budgetMode=false,measure=true,navHeight=0,screenH=0,screenW=0,maxY=0
let headerY=0,travelY=0,navHidden=false,navWhite=false,dirtyScroll=true,rafID=0
let measures=0,navUntil=0,storyViewport37=0
const tracks=panels.map(item=>({...item,film:item.el.querySelector('.frame'),state:Object.assign(timeline[item.id],{id:item.id,time:0,at:0,views:0,rendered:0})}))
function wake(){if(ready&&!rafID&&!document.hidden)rafID=requestAnimationFrame(frame)}
function suspend(){for(const s of Object.values(timeline))s.at=0;wake()}
function syncViewport37(){const v=window.visualViewport;if(v&&abs(v.scale-1)>.025)return;const h=Math.max(120,Math.round(v?.height||innerHeight));if(abs(h-storyViewport37)>=2){storyViewport37=h;document.documentElement.style.setProperty('--story-h',h+'px')}}
function invalidate(){syncViewport37();measure=dirtyScroll=true;wake()}
// R42. Position and time never co-own a timeline. Normal scroll is never consumed.
// Scroll owns the chapters that visitors explore in either direction.
// The two demonstrations share proof's forward clock and hold their final pose.
const stepCount42={context:3,team:3,network:4}
const clocks42={
 run:[[0,3.25,5.1,6.95,9.15],[1.8,1.65,1.65,1.9]],
 control:[[18,92,162,256,282].map(fr=>(fr-18)/264*runtime.control),[2.1,2,2.85,.95]],
 proof:[[0,2.1,6.65,7.8],[2.8,3.15,.95]]
}
let motionAnchor41=null
function position41(r){return clamp((scrollY-r.top)/max(1,r.height-r.fh))}

function onMove(){dirtyScroll=true;wake()}
addEventListener('scroll',onMove,{passive:true})
addEventListener('resize',invalidate,{passive:true})
window.visualViewport?.addEventListener('resize',invalidate,{passive:true})
document.addEventListener('visibilitychange',suspend)
head.addEventListener('focusin',onMove)
head.addEventListener('focusout',onMove)
const resizeWatch=new ResizeObserver(invalidate)
for(const r of tracks){resizeWatch.observe(r.el);resizeWatch.observe(r.art)}
for(const el of $$('.edit'))resizeWatch.observe(el)
resizeWatch.observe($('#roles'));resizeWatch.observe(head);resizeWatch.observe($('#end'))
const captions=['#core .cta','#merged','#roles .current','#runStatus','#control figcaption','#officeText','#auditBottom']
function layout(y){
 measure=false;measures++
 const H=window.visualViewport&&abs(visualViewport.scale-1)<.025?visualViewport.height:innerHeight
 const W=document.documentElement.clientWidth
 const first=!screenH,changed=W!==screenW||first,turned=!first&&changed

 const turned42=!!screenW&&Math.abs(W-screenW)>80&&Math.min(W,screenW)<=760&&(W>H)!==(screenW>screenH)
 const rotationAnchor42=turned42&&motionAnchor41&&(!window.visualViewport||abs(visualViewport.scale-1)<.025)?{...motionAnchor41}:null
 screenH=H;screenW=W;navHeight=head.offsetHeight
 maxY=max(0,document.documentElement.scrollHeight-H)
 small=port.matches;isWidePhone=!small&&innerHeight<=555
 for(const [i,r] of tracks.entries()){
  const {id,el,film,art,state:s}=r
  const c=film.getBoundingClientRect(),e=el.getBoundingClientRect()
  const box=n=>{const a=n.getBoundingClientRect();return {y:a.top-c.top,h:a.height}}
  r.top=e.top+y;r.height=e.height;r.fh=c.height
  r.heading=box(el.querySelector('h1,h2'));r.caption=box($(captions[i]))
  r.artY=box(art).y
  const w=art.clientWidth,h=art.clientHeight
  if(changed||w!==s.width||h!==s.height){
   s.width=w;s.height=h;dirty.add(id);if(id==='control')lastFr=-1
  }
  if(turned)s.at=0
 }

 if(rotationAnchor42){
  const a=tracks.find(r=>r.id===rotationAnchor42.id)
  if(a&&a.height>a.fh){const dest=clamp(a.top+rotationAnchor42.frac*(a.height-a.fh),0,maxY)
   if(abs(scrollY-dest)>1){window.scrollTo({top:dest,behavior:'instant'});y=scrollY}
  }
 }
 if(changed){travelY=0;headerY=y}
}
function updateHeader(y,now){headerY=y;navHidden=head.getBoundingClientRect().bottom<=0;retainLocale();const a=$('#core').getBoundingClientRect(),z=$('#start').getBoundingClientRect();dock.hidden=!(a.bottom<=50&&z.top>=92&&scrollY+innerHeight<document.documentElement.scrollHeight-2)}
function positions(y,now){
 const v=window.visualViewport,H=v&&abs(v.scale-1)<.05?v.height:innerHeight,oc=v&&abs(v.scale-1)<.05?v.offsetTop:0
 const lo=max(oc,head.getBoundingClientRect().bottom),hi=oc+H,usable=max(1,hi-lo)
 const visible=d=>max(0,min(hi,d.bottom)-max(lo,d.top))
 const ratio=d=>visible(d)/max(1,d.height)
 for(const [i,r] of tracks.entries()){
  const {id,state:s,el,art}=r,storybox=el.getBoundingClientRect(),f=r.film.getBoundingClientRect(),mult=art.getBoundingClientRect()
  const h=el.querySelector('h1,h2').getBoundingClientRect(),c=$(captions[i]).getBoundingClientRect()
  r.seen=ratio(mult);r.ht=ratio(h);r.ct=ratio(c)
  r.near=storybox.top<hi+H*.48&&storybox.bottom>lo-H*.36
  r.isIn=f.top<hi-1&&f.bottom>lo+1
  if(!s.revealed&&r.near){s.revealed=true;el.classList.add('revealed')}
  if(!r.isIn){
    const away=f.bottom<=lo?lo-f.bottom:f.top-hi
    if(away>min(56,.12*H)){s.left42=true}
  }else if(!s.visible||!s.seen42){
    s.views++;s.seen42=true
    if(clocks42[id]&&(!s.init42||s.left42)){
      s.init42=true;s.elapsed42=0;s.q=0;s.at=0;s.done=false;dirty.add(id)
    }
    s.left42=false
  }
  s.visible=r.isIn
  if(id==='core'){
   r.open=r.heroVisible=mult.width>0&&visible(mult)>=min(76,mult.height*.45,H*.46)
  }else{
   // Measure the actual action and its text, excluding spacers and ancillary footnotes.
   const span=max(c.bottom,mult.bottom)-min(h.top,mult.top,c.top)
   const titleOK=r.ht>=.78||span>usable&&h.top<lo
   const artOK=visible(mult)>=min(mult.height*.78,usable*.64)
   const statusOK=visible(c)>=min(c.height*.86,usable*.75)
   const codeOK=id!=='run'||ratio($('#code').getBoundingClientRect())>=.83
   r.open=r.isIn&&titleOK&&artOK&&statusOK&&codeOK
   // The first frame and text are already available. Start the clock when the
   // focal art and its caption can be read, not at a one-pixel intersection.
   if(id==='proof')r.open=r.isIn&&visible(mult)>=min(mult.height*.57,usable*.43)&&visible(c)>=min(c.height*.68,usable*.54)
   if(id==='run'||id==='control'){
    // Hysteresis keeps minor finger or browser-bar movement from cycling playback.
    const hold=r.readable
    r.open=r.isIn&&visible(mult)>=min(mult.height*(hold ? .54 : .68),usable*.55)
      &&visible(c)>=min(c.height*(hold ? .58 : .75),usable*.54)
   }
  }
  r.readable=r.open
  if(!r.open)s.at=0
 }
 if(quiet===reduced.matches){
   const anch=tracks.find(r=>r.id!=='core'&&r.isIn&&y>=r.top-screenH*.22&&y<=r.top+max(0,r.height-r.fh)+screenH*.22)
   motionAnchor41=anch?{id:anch.id,frac:position41(anch)}:null
 }
 dirtyScroll=false
}
 // Read, then move to the next subject. One elapsed time drives the picture and caption.

function readClock42(id,t){
 const [marks,holds]=clocks42[id]
 let z=t
 for(let i=0;i<holds.length;i++){if(z<holds[i])return mix(marks[i],marks[i+1],z/holds[i]);z-=holds[i]}
 return marks[marks.length-1]
}
function localAdvance(r,now){
 const {id,state:s}=r,limit=runtime[id],n=stepCount42[id]
 if(quiet){s.reduced=true;s.q=limit;s.step42=n?n-1:0;s.done=true;s.at=0;
  s.time=id==='core'?(s.started?s.time:4.5):id==='team'?7.7:id==='network'?9.84:limit;return}
 if(s.reduced){s.reduced=false;s.at=0;if(clocks42[id]){s.elapsed42=0;s.q=0;s.done=false}}
 if(paused||id==='core'&&(!heroReady||!r.open)||id!=='core'&&!r.isIn){s.at=0;return}
 if(!s.started){s.started=true;s.dir=1;r.readyAt=now}
 r.armed=true
 const step=s.at?max(0,(now-s.at)/1000):0;s.at=now
 if(id!=='core'||!filmActive()||hold39===null)s.time+=min(step,.20)
 if(id==='core'){s.q=min(limit,s.time);s.done=s.q>=limit;return}
 if(n){
  let p=position41(r)

  const semantic=min(n-1,Math.floor(n*p));s.step42=semantic
  let target
  if(id==='context'){const k=[0,2.15,6.37,7.1],j=min(2,Math.floor(p*3));target=mix(k[j],k[j+1],p*3-j)}
  else target=clamp(n*p-.5,0,n-1)
  const d=target-s.q
  const jump=s.lastTarget42!=null&&abs(target-s.lastTarget42)
  const fast=jump>(id==='network'||id==='team' ? .65 : 1.5)
  s.q=s.lastTarget42==null||abs(d)<.002||fast?target:target-d*exp(-min(.3,max(step,.012))/.054)
  s.lastTarget42=target;s.done=abs(s.q-target)<.002
 }else{
  // One local forward clock: a reversal inside the frame cannot rewind it.
  // Narrative time is suspended when the action/caption is not readable.
  if(r.readable&&!(id==='control'&&orbitHand)){
   if(!s.done)s.elapsed42=(s.elapsed42||0)+min(step,id==='proof' ? .7 : .18)
  }else s.at=0
  s.q=readClock42(id,s.elapsed42||0);s.done=s.q>=limit
 }
}
// Request the original plates as their chapters approach. A missing plate
// must never prevent the other scenes or the text from starting.
function preparePlate(track,index,name){
 if(track.requested||track.top>scrollY+max(screenH*4,2600)||track.top+track.height<scrollY-screenH)return
 track.requested=true
 const src=new URL(name+'.webp',assetRoot).href
 load(src).then(image=>{
  arts[index]=image
  track.el.style.setProperty('--'+name,'url("'+src+'")')
  if(track.id==='team'){
   try{pano=portals()}catch{pano=null}
   if(pano)$('#water').classList.remove('poster')
  }
  redraw(track.id)
 }).catch(()=>{track.el.dataset.plate='unavailable';redraw(track.id)})
}
function frame(now){
 rafID=0
 if(!ready||document.hidden||document.body.classList.contains('menu-open'))return
 if(dirtyScroll||measure||navUntil){
  if(measure)layout(scrollY)
  const y=clamp(scrollY,0,maxY)
  updateHeader(y,now);positions(y,now);if(now>=navUntil)navUntil=0
  preparePlate(tracks[2],2,'doors')
  preparePlate(tracks[5],1,'town')
 }
 // Avoid compiling the large mechanism over the first visible panorama frames.
 const warmRig=tracks[3].near||tracks[4].near||tracks[2].state.done&&tracks[2].state.step42===2
 if(!rigLoading&&!rigFailed&&web&&warmRig)rig3().catch(lostRig)
 let loop=false
 for(const r of tracks){
  const {id,state:s}=r
  if(!r.near||!r.isIn&&s.painted&&!dirty.has(id))continue
  localAdvance(r,now)
  const moving=!quiet&&!paused&&(r.open||r.isIn&&stepCount42[id]&&!s.done)
  const animated=moving&&(['core','team','context','network','proof'].includes(id)||id==='control'&&orbitSpeed>.007)
  if(animated||moving&&!s.done&&!(id==='control'&&orbitHand))loop=true
  const interval=id==='network'?22:id==='core'&&filmActive()?0:s.done&&id!=='core'?28:10
  if(!dirty.has(id)&&s.painted&&s.paintedStep42===s.step42&&(s.drawn===s.q&&!animated||now-s.stamp<interval&&!s.done||s.done&&s.drawn===s.q&&now-s.stamp<interval))continue
  dirty.delete(id);dt=clamp((now-s.stamp)*.001,.001,.088);s.stamp=now;t=s.time
  const phase=s.phase
  chapter(id,s.q,s);s.paintedStep42=s.step42;s.painted=true;s.drawn=s.q;s.rendered++
  if(phase!==s.phase&&id!=='core')dirtyScroll=true
 }
 if(loop||dirtyScroll||navUntil)wake()
}

async function boot(){
 syncViewport37();
 const load3=async()=>{
  if(!window.WebGL2RenderingContext)return null
  const probe=document.createElement('canvas').getContext('webgl2')
  if(!probe)return null
  const cap=probe.getExtension('WEBGL_debug_renderer_info')
  budgetMode=!!(cap&&/swiftshader|software|llvmpipe|basic render/i.test(probe.getParameter(cap.UNMASKED_RENDERER_WEBGL)))
  probe.getExtension('WEBGL_lose_context')?.loseContext()
  addons=JSON.parse(await unpack('studio.bin'))
  return import3()
 }
 const modules=load3().catch(()=>null)
 document.fonts.ready.then(invalidate)
 await Promise.all([Promise.all(media.brands.map(load)).then(x=>marks.push(...x)),$('.mast .proai-logo-r341__static').decode().catch(()=>{})])
 ready=true;wake()
 // A slow connection must not permanently select the fallback.
 const pending=setTimeout(()=>{
  heroReady=true;document.body.dataset.heroFallback='';redraw('core')
 },1400)
 web=await modules
 clearTimeout(pending)
 if(web)try{drawHero=hero3()}catch(e){drawHero=null}
 if(web&&!navigator.connection?.saveData)prepareRecording()
 if(!web)lostRig()
 if(drawHero)delete document.body.dataset.heroFallback
 else document.body.dataset.heroFallback=''
 heroReady=true;redraw(...ids)
 document.body.dataset.ready=drawHero?'3d':'2d'
}
boot().catch(e=>{document.body.dataset.ready='fallback';document.body.dataset.heroFallback='';ready=heroReady=true;lostRig();wake()})
