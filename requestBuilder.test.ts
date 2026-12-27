import { asJson } from "./codec"
import { buildRequest } from "./requestBuilder"

const url = "https://example.org/"

test("method and body from requestInit are preserved", async () => {
    const request = buildRequest(it => {
        it.buildUrlFrom(url)
        it.requestInit({ method: "POST", body: "from init" })
    })

    expect(request.init.method).toBe("POST")
    expect(request.init.body).toBe("from init")

    const fetchRequest = request.toFetchRequest()
    expect(fetchRequest.method).toBe("POST")
    expect(await fetchRequest.text()).toBe("from init")
})

test("explicit method and body take precedence over requestInit", () => {
    const request = buildRequest(it => {
        it.buildUrlFrom(url)
        it.method("PUT")
        it.rawBody("explicit")
        it.requestInit({ method: "POST", body: "from init" })
    })

    expect(request.init.method).toBe("PUT")
    expect(request.init.body).toBe("explicit")
})

test("explicit method keeps the body from requestInit", () => {
    const request = buildRequest(it => {
        it.buildUrlFrom(url)
        it.requestInit({ method: "POST", body: "from init" })
        it.method("PUT")
    })

    expect(request.init.method).toBe("PUT")
    expect(request.init.body).toBe("from init")
})

test("encoded body keeps the method from requestInit", () => {
    const request = buildRequest(it => {
        it.buildUrlFrom(url)
        it.requestInit({ method: "POST", body: "from init" })
        it.body(asJson({ a: 1 }))
    })

    expect(request.init.method).toBe("POST")
    expect(request.init.body).toBe('{"a":1}')
    expect(request.headers.get("Content-Type")).toBe("application/json")
})

test("explicit empty body overrides the body from requestInit", () => {
    const request = buildRequest(it => {
        it.buildUrlFrom(url)
        it.requestInit({ method: "POST", body: "from init" })
        it.rawBody("")
    })

    expect(request.init.body).toBe("")
})

test("request without method and body defaults to a GET without body", () => {
    const fetchRequest = buildRequest(it => it.buildUrlFrom(url)).toFetchRequest()

    expect(fetchRequest.method).toBe("GET")
    expect(fetchRequest.body).toBeNull()
})
