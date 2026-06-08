const TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJNYXBDbGFpbXMiOnsiYXVkIjoiaHR0cDovLzIwLjI0NC41Ni4xNDQvZXZhbHVhdGlvbi1zZXJ2aWNlIiwiZW1haWwiOiJhMjAyM2NzZTk1MzlAaW1zZWMuYWMuaW4iLCJleHAiOjE3ODA4OTkyNTQsImlhdCI6MTc4MDg5ODM1NCwiaXNzIjoiQWZmb3JkIE1lZGljYWwgVGVjaG5vbG9naWVzIFByaXZhdGUgTGltaXRlZCIsImp0aSI6Ijc3YTBkMzY3LWRkNzEtNGMzMS04M2Y2LWI4NTI0Y2M3OWE3NCIsImxvY2FsZSI6ImVuLUlOIiwibmFtZSI6ImF2bmlzaCBrdW1hciIsInN1YiI6ImJhZWViZjE4LTg0OGEtNDBiNi1iMDg3LTYyZGU4MjYzMTk0YyJ9LCJlbWFpbCI6ImEyMDIzY3NlOTUzOUBpbXNlYy5hYy5pbiIsIm5hbWUiOiJhdm5pc2gga3VtYXIiLCJyb2xsTm8iOiIyMzAxNDMwMTAwMDY1IiwiYWNjZXNzQ29kZSI6Im55WFFNdSIsImNsaWVudElEIjoiYmFlZWJmMTgtODQ4YS00MGI2LWIwODctNjJkZTgyNjMxOTRjIiwiY2xpZW50U2VjcmV0IjoiQUd6WU5HVE1qZVhIbmNkeCJ9.imFQwm3DJ1blSCwcS_pJi2XyrNv_t6Bi6zoop49iOiA";

export async function Log(stack, level, packageName, message) {
  try {
    const response = await fetch(
      "http://20.244.56.144/evaluation-service/logs",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${TOKEN}`
        },
        body: JSON.stringify({
          stack,
          level,
          package: packageName,
          message
        })
      }
    );

    return await response.json();
  } catch (err) {
    console.error(err);
  }
}