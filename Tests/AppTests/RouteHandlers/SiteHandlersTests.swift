//
//  SiteHandlers.swift
//  GitattributesIO
//
//  Created by Joe Blau on 12/22/16.
//
//

import XCTest
import Vapor
import HTTP
#if os(Linux)
import Glibc
#else
import Darwin
#endif

@testable import App

class SiteHandlersTests: XCTestCase {
    
    static let allTests = [
        ("testServer_index", testServer_index),
        ("testServer_docs", testServer_docs),
        ("testServer_tagManager_set", testServer_tagManager_set),
        ("testServer_tagManager_unsetOrBlank", testServer_tagManager_unsetOrBlank),
        ("testServer_templatesJSON_noTerm", testServer_templatesJSON_noTerm),
        ("testServer_templatesJSON_term", testServer_templatesJSON_term),
        ("testServer_templatesJSON_term_capitalLetter", testServer_templatesJSON_term_capitalLetter),
        ("testServer_templatesJSON_multipleTerms", testServer_templatesJSON_multipleTerms)
    ]

    func testServer_index() throws {
        if let byteCount = try responseForRequest("/").http.body.count {
            XCTAssertGreaterThan(byteCount, 0)
        } else {
            XCTFail()
        }
    }

    func testServer_docs() throws {
        let response = try responseForRequest("/docs")
        XCTAssertEqual(response.http.status, .ok)
        if let data = response.http.body.data, let body = String(data: data, encoding: .utf8) {
            XCTAssertTrue(body.contains("/api/"))
        } else {
            XCTFail()
        }
    }

    func testServer_tagManager_set() throws {
        setenv("GOOGLE_ANALYTICS_UID", "GTM-TEST123", 1)
        defer { unsetenv("GOOGLE_ANALYTICS_UID") }
        let application = try Gitattributes().app(.detect())

        for url in ["/", "/docs"] {
            let body = try bodyForRequest(url, in: application)
            XCTAssertTrue(body.contains("<script async src=\"https://www.googletagmanager.com/gtm.js?id=GTM-TEST123\"></script>"), url)
            XCTAssertTrue(body.contains("function gtag(){dataLayer.push(arguments);}"), url)
        }
    }

    func testServer_tagManager_unsetOrBlank() throws {
        defer { unsetenv("GOOGLE_ANALYTICS_UID") }
        let application = try Gitattributes().app(.detect())

        for value in [nil, "", "  "] as [String?] {
            if let value = value {
                setenv("GOOGLE_ANALYTICS_UID", value, 1)
            } else {
                unsetenv("GOOGLE_ANALYTICS_UID")
            }
            for url in ["/", "/docs"] {
                let body = try bodyForRequest(url, in: application)
                let label = "\(url) with GOOGLE_ANALYTICS_UID=\(String(describing: value))"
                XCTAssertFalse(body.contains("googletagmanager.com"), label)
                // main.js reports web vitals through window.gtag, so the stub stays defined
                XCTAssertTrue(body.contains("function gtag(){dataLayer.push(arguments);}"), label)
            }
        }
    }

    func testServer_templatesJSON_noTerm() throws {
        if let byteCount = try responseForRequest("/dropdown/templates.json").http.body.count {
            XCTAssertGreaterThan(byteCount, 0)
        } else {
            XCTFail()
        }
    }

    func testServer_templatesJSON_term() throws {
        if let byteCount = try responseForRequest("/dropdown/templates.json?term=java").http.body.count {
            XCTAssertGreaterThan(byteCount, 0)
        } else {
            XCTFail()
        }
    }

    func testServer_templatesJSON_term_capitalLetter() throws {
        if let byteCount = try responseForRequest("/dropdown/templates.json?term=Java").http.body.count {
            XCTAssertGreaterThan(byteCount, 0)
        } else {
            XCTFail()
        }
    }

    func testServer_templatesJSON_multipleTerms() throws {
        if let byteCount = try responseForRequest("/dropdown/templates.json?term=java,ada").http.body.count {
            XCTAssertGreaterThan(byteCount, 0)
        } else {
            XCTFail()
        }
    }


    // MARK: - Private

    private func responseForRequest(_ url: String) throws -> Response {
        let application = try Gitattributes().app(.detect())
        let request = HTTPRequest(method: .GET, url: URL(string: url)!)
        let wrappedRequest = Request(http: request, using: application)

        let responder = try application.make(Responder.self)
        return try responder.respond(to: wrappedRequest).wait()
    }

    private func bodyForRequest(_ url: String, in application: Application) throws -> String {
        let request = Request(http: HTTPRequest(method: .GET, url: URL(string: url)!), using: application)
        let response = try application.make(Responder.self).respond(to: request).wait()
        XCTAssertEqual(response.http.status, .ok, url)
        guard let data = response.http.body.data, let body = String(data: data, encoding: .utf8) else {
            XCTFail("no body for \(url)")
            return ""
        }
        return body
    }
}
